/** Only the fields of the GitHub REST `/users/:user/repos` payload that we use. */
export interface GitHubRepo {
	name: string;
	description: string | null;
	html_url: string;
	homepage: string | null;
	language: string | null;
	pushed_at: string;
	fork: boolean;
	archived: boolean;
}

/** Subset of the GitHub REST `/users/:user` payload. */
export interface GitHubUser {
	public_repos: number;
	followers: number;
	created_at: string;
}

export interface GitHubContributionsResponse {
	data?: {
		user?: {
			contributionsCollection?: {
				totalCommitContributions: number;
				totalPullRequestContributions: number;
				totalIssueContributions: number;
				contributionCalendar: { totalContributions: number };
			};
		};
	};
}

/** The shape the UI consumes, after filtering and formatting on the server. */
export interface GitHubActivity {
	fetchedAt: string;
	user: {
		publicRepos: number;
		followers: number;
		createdAt: string;
	} | null;
	activeRepos: ActiveRepo[];
	languages: LanguageShare[];
	contributions: Contributions | null;
}

export interface ActiveRepo {
	name: string;
	description: string | null;
	url: string;
	homepage: string | null;
	language: string | null;
	pushedAt: string;
}

export interface LanguageShare {
	name: string;
	count: number;
	/** 0–1, rounded to two decimals. */
	share: number;
}

export interface Contributions {
	total: number;
	commits: number;
	pullRequests: number;
	issues: number;
}
