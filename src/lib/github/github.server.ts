import { env } from "#/env/env.server";
import { selectActiveRepos, summarizeLanguages } from "#/lib/github/transform";
import type {
	GitHubActivity,
	GitHubContributionsResponse,
	GitHubRepo,
	GitHubUser,
} from "#/types/github";

const GITHUB_API = "https://api.github.com";
const LOGIN = "alexknipfer";
const MAX_PAGES = 3;
const CACHE_TTL_MS = 15 * 60_000;
const DAY_MS = 24 * 60 * 60 * 1000;

const CONTRIBUTIONS_QUERY = `
	query Contributions($login: String!, $from: DateTime!, $to: DateTime!) {
		user(login: $login) {
			contributionsCollection(from: $from, to: $to) {
				totalCommitContributions
				totalPullRequestContributions
				totalIssueContributions
				contributionCalendar {
					totalContributions
				}
			}
		}
	}
`;

export type GitHubApiClient = ReturnType<typeof createGitHubApiClient>;

let cache: { data: GitHubActivity; expiresAt: number } | null = null;

function githubHeaders(extra?: Record<string, string>) {
	const headers: Record<string, string> = {
		Accept: "application/vnd.github+json",
		"X-GitHub-Api-Version": "2022-11-28",
		"User-Agent": `alexknipfer.com (${LOGIN})`,
		...extra,
	};

	// Optional so the site still builds and renders without a token; unauthenticated
	// requests are rate limited to 60/hour, which is only practical for local dev.
	if (env.GITHUB_TOKEN) {
		headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
	}

	return headers;
}

async function githubFetch(path: string, init?: RequestInit) {
	const response = await fetch(`${GITHUB_API}${path}`, {
		...init,
		headers: githubHeaders(init?.headers as Record<string, string>),
	});

	if (!response.ok) {
		console.error(
			`GitHub request failed: ${init?.method ?? "GET"} ${path} → ${response.status} ${response.statusText}`,
		);
		throw new Error(`GitHub request failed with status ${response.status}`);
	}

	return response;
}

async function fetchRepos(): Promise<GitHubRepo[]> {
	const repos: GitHubRepo[] = [];

	for (let page = 1; page <= MAX_PAGES; page++) {
		const response = await githubFetch(
			`/users/${LOGIN}/repos?sort=pushed&direction=desc&type=owner&per_page=100&page=${page}`,
		);
		const batch = (await response.json()) as GitHubRepo[];
		repos.push(...batch);

		if (batch.length < 100) {
			break;
		}
	}

	return repos;
}

async function fetchUser(): Promise<GitHubUser> {
	const response = await githubFetch(`/users/${LOGIN}`);
	return (await response.json()) as GitHubUser;
}

async function fetchContributions(): Promise<GitHubActivity["contributions"]> {
	if (!env.GITHUB_TOKEN) {
		// The GraphQL API requires authentication.
		return null;
	}

	const to = new Date();
	const from = new Date(to.getTime() - 365 * DAY_MS);

	const response = await githubFetch("/graphql", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			query: CONTRIBUTIONS_QUERY,
			variables: {
				login: LOGIN,
				from: from.toISOString(),
				to: to.toISOString(),
			},
		}),
	});

	const payload = (await response.json()) as GitHubContributionsResponse;
	const collection = payload.data?.user?.contributionsCollection;

	if (!collection) {
		return null;
	}

	return {
		total: collection.contributionCalendar.totalContributions,
		commits: collection.totalCommitContributions,
		pullRequests: collection.totalPullRequestContributions,
		issues: collection.totalIssueContributions,
	};
}

async function fetchActivity(): Promise<GitHubActivity> {
	const [reposResult, userResult, contributionsResult] =
		await Promise.allSettled([fetchRepos(), fetchUser(), fetchContributions()]);

	// Repos drive the entire section, so a failure there is fatal for this widget.
	if (reposResult.status === "rejected") {
		throw reposResult.reason;
	}

	if (userResult.status === "rejected") {
		console.error("GitHub user lookup failed:", userResult.reason);
	}

	if (contributionsResult.status === "rejected") {
		console.error(
			"GitHub contributions lookup failed:",
			contributionsResult.reason,
		);
	}

	const repos = reposResult.value;
	const user = userResult.status === "fulfilled" ? userResult.value : null;
	const contributions =
		contributionsResult.status === "fulfilled"
			? contributionsResult.value
			: null;

	const now = new Date();

	return {
		fetchedAt: now.toISOString(),
		user: user
			? {
					publicRepos: user.public_repos,
					followers: user.followers,
					createdAt: user.created_at,
				}
			: null,
		activeRepos: selectActiveRepos(repos, { now }),
		languages: summarizeLanguages(repos, { now }),
		contributions,
	};
}

/** Returns cached activity when warm; otherwise hits the GitHub API. */
async function getActivity(): Promise<GitHubActivity> {
	if (cache && cache.expiresAt > Date.now()) {
		return cache.data;
	}

	const data = await fetchActivity();
	cache = { data, expiresAt: Date.now() + CACHE_TTL_MS };

	return data;
}

export function createGitHubApiClient() {
	return { getActivity };
}
