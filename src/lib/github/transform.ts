import type { ActiveRepo, GitHubRepo, LanguageShare } from "#/types/github";

const DAY_MS = 24 * 60 * 60 * 1000;

interface WindowOptions {
	now?: Date;
	windowDays?: number;
	limit?: number;
}

function isWithinWindow(iso: string, now: Date, windowDays: number) {
	const pushed = new Date(iso).getTime();

	if (Number.isNaN(pushed)) {
		return false;
	}

	return now.getTime() - pushed <= windowDays * DAY_MS;
}

function isOwnProject(repo: GitHubRepo) {
	return !repo.fork && !repo.archived;
}

/** Skip scaffolding/profile repos that would render as a bare name. */
function hasProjectSignal(repo: GitHubRepo) {
	return Boolean(repo.description || repo.homepage || repo.language);
}

/**
 * Non-fork, non-archived repos with something to show, pushed within the window,
 * newest first. The window is intentionally long: the page is the main place the
 * work is listed now, and GitHub activity is intermittent.
 */
export function selectActiveRepos(
	repos: GitHubRepo[],
	{ now = new Date(), windowDays = 1095, limit = 12 }: WindowOptions = {},
): ActiveRepo[] {
	return repos
		.filter(isOwnProject)
		.filter(hasProjectSignal)
		.filter((repo) => isWithinWindow(repo.pushed_at, now, windowDays))
		.sort(
			(a, b) =>
				new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
		)
		.slice(0, limit)
		.map((repo) => ({
			name: repo.name,
			description: repo.description?.trim() || null,
			url: repo.html_url,
			homepage: repo.homepage?.trim() || null,
			language: repo.language,
			pushedAt: repo.pushed_at,
		}));
}

/** Top languages by repo count across recently touched own projects. */
export function summarizeLanguages(
	repos: GitHubRepo[],
	{ now = new Date(), windowDays = 1095, limit = 4 }: WindowOptions = {},
): LanguageShare[] {
	const counts = new Map<string, number>();

	for (const repo of repos) {
		if (!isOwnProject(repo) || !repo.language) {
			continue;
		}

		if (!isWithinWindow(repo.pushed_at, now, windowDays)) {
			continue;
		}

		counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
	}

	const total = [...counts.values()].reduce((sum, count) => sum + count, 0);

	if (total === 0) {
		return [];
	}

	return [...counts.entries()]
		.sort((a, b) => b[1] - a[1])
		.slice(0, limit)
		.map(([name, count]) => ({
			name,
			count,
			share: Math.round((count / total) * 100) / 100,
		}));
}

/** "just now" · "12m ago" · "5h ago" · "3d ago" · "4mo ago" · "2y ago" */
export function formatRelativeTime(
	iso: string | null | undefined,
	now: Date = new Date(),
): string | null {
	if (!iso) {
		return null;
	}

	const time = new Date(iso).getTime();

	if (Number.isNaN(time)) {
		return null;
	}

	const minutes = Math.round((now.getTime() - time) / 60_000);

	if (minutes < 1) {
		return "just now";
	}

	if (minutes < 60) {
		return `${minutes}m ago`;
	}

	const hours = Math.round(minutes / 60);

	if (hours < 24) {
		return `${hours}h ago`;
	}

	const days = Math.round(hours / 24);

	if (days < 30) {
		return `${days}d ago`;
	}

	const months = Math.round(days / 30);

	if (months < 12) {
		return `${months}mo ago`;
	}

	return `${Math.round(days / 365)}y ago`;
}

/** 1234 → "1.2K", 999 → "999" */
export function formatCompactCount(value: number): string {
	if (!Number.isFinite(value)) {
		return "0";
	}

	return new Intl.NumberFormat("en-US", {
		notation: "compact",
		maximumFractionDigits: 1,
	}).format(value);
}
