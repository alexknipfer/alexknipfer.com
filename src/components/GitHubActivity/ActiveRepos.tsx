import { Await } from "@tanstack/react-router";
import { ErrorBoundary } from "#/components/ErrorBoundary";
import { formatRelativeTime } from "#/lib/github/transform";
import type { ActiveRepo, GitHubActivity } from "#/types/github";

const GITHUB_PROFILE = "https://github.com/alexknipfer";

function RepoRow({ repo }: { repo: ActiveRepo }) {
	const pushed = formatRelativeTime(repo.pushedAt);

	return (
		<li className="group border-t border-line first:border-t-0">
			<div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
				<div className="min-w-0">
					<a
						href={repo.url}
						target="_blank"
						rel="noopener noreferrer"
						className="link-animation text-sm font-medium text-fg-highlighted"
					>
						{repo.name}
					</a>
					{repo.description && (
						<p className="mt-1 max-w-prose text-sm text-fg-muted">
							{repo.description}
						</p>
					)}
				</div>
				<div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 sm:justify-end">
					{repo.language && (
						<span className="text-label flex items-center gap-1.5">
							<span
								aria-hidden="true"
								className="size-1.5 rounded-full bg-primary"
							/>
							{repo.language}
						</span>
					)}
					{pushed && (
						// Formatted from the server clock during SSR and from the browser
						// clock on hydration, so the minute can legitimately differ.
						<span suppressHydrationWarning className="text-label tabular-nums">
							{pushed}
						</span>
					)}
					{repo.homepage && (
						<a
							href={repo.homepage}
							target="_blank"
							rel="noopener noreferrer"
							className="text-label link-animation text-fg-highlighted"
						>
							live ↗
						</a>
					)}
				</div>
			</div>
		</li>
	);
}

function PendingRepos() {
	return (
		<div aria-hidden="true" className="flex flex-col gap-4">
			{[0, 1, 2, 3].map((row) => (
				<div
					key={row}
					className="flex items-center justify-between gap-4 border-t border-line pt-4 first:border-t-0 first:pt-0"
				>
					<div
						className="h-3 rounded-sm bg-surface-elevated"
						style={{ width: `${45 + row * 7}%` }}
					/>
					<div className="h-3 w-16 rounded-sm bg-surface-elevated" />
				</div>
			))}
		</div>
	);
}

function UnavailableRepos() {
	return (
		<div className="rounded-lg border border-line bg-surface-muted/50 p-5">
			<p className="text-sm text-fg">
				I&apos;m always tinkering with something. The live activity feed is
				taking a break right now, but the repositories are still there.
			</p>
			<a
				href={GITHUB_PROFILE}
				target="_blank"
				rel="noopener noreferrer"
				className="text-label link-animation mt-3 inline-block text-fg-highlighted"
			>
				github.com/alexknipfer ↗
			</a>
		</div>
	);
}

function RepoList({ activity }: { activity: GitHubActivity }) {
	const repos = activity.activeRepos;

	if (repos.length === 0) {
		return <UnavailableRepos />;
	}

	return (
		<ul className="flex flex-col">
			{repos.map((repo) => (
				<RepoRow key={repo.name} repo={repo} />
			))}
		</ul>
	);
}

export function ActiveRepos({
	activity,
}: {
	activity: Promise<GitHubActivity>;
}) {
	return (
		<ErrorBoundary fallback={<UnavailableRepos />}>
			<Await promise={activity} fallback={<PendingRepos />}>
				{(activity) => <RepoList activity={activity} />}
			</Await>
		</ErrorBoundary>
	);
}
