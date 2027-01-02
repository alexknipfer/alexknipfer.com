import { Await } from "@tanstack/react-router";
import { ErrorBoundary } from "#/components/ErrorBoundary";
import { Marquee } from "#/components/Marquee";
import { formatCompactCount, formatRelativeTime } from "#/lib/github/transform";
import type { GitHubActivity } from "#/types/github";

function buildTickerItems(activity: GitHubActivity): string[] {
	const items: string[] = [];
	const { contributions, languages, user, activeRepos } = activity;

	if (contributions) {
		items.push(
			`${formatCompactCount(contributions.total)} contributions / 12 mo`,
		);
	}

	const topLanguage = languages[0];

	if (topLanguage) {
		items.push(`mostly ${topLanguage.name} · ${topLanguage.count} repos`);
	}

	if (user) {
		items.push(`${user.publicRepos} public repos`);
	}

	if (activeRepos.length > 0) {
		items.push(`${activeRepos.length} recent repos`);

		const lastPush = formatRelativeTime(activeRepos[0]?.pushedAt);

		if (lastPush) {
			items.push(`last push ${lastPush}`);
		}
	}

	if (user) {
		const since = new Date(user.createdAt).getFullYear();

		if (!Number.isNaN(since)) {
			items.push(`building in public since ${since}`);
		}
	}

	return items;
}

function TickerItem({ children }: { children: React.ReactNode }) {
	return (
		<span className="flex items-center gap-3">
			{/* Relative timestamps are rendered from the server clock and re-read
			    from the browser clock on hydration, so the text can differ by a
			    minute. Keep the server text rather than warning about it. */}
			<span suppressHydrationWarning className="text-label text-fg">
				{children}
			</span>
			<span aria-hidden="true" className="size-1 rounded-full bg-primary" />
		</span>
	);
}

function TickerShell({ children }: { children: React.ReactNode }) {
	return (
		<div className="border-y border-line bg-surface py-2.5 [mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%_-_1.5rem),transparent)]">
			{children}
		</div>
	);
}

function PendingTicker() {
	return (
		<TickerShell>
			<p className="text-label px-1">syncing github activity…</p>
		</TickerShell>
	);
}

function UnavailableTicker() {
	return (
		<TickerShell>
			<p className="text-label px-1">
				live github stats unavailable —{" "}
				<a
					href="https://github.com/alexknipfer"
					target="_blank"
					rel="noopener noreferrer"
					className="link-animation text-fg-highlighted"
				>
					view profile
				</a>
			</p>
		</TickerShell>
	);
}

function Ticker({ activity }: { activity: GitHubActivity }) {
	const items = buildTickerItems(activity);

	if (items.length === 0) {
		return null;
	}

	return (
		<TickerShell>
			<Marquee repeat={2} className="[--duration:70s]">
				{() => items.map((item) => <TickerItem key={item}>{item}</TickerItem>)}
			</Marquee>
		</TickerShell>
	);
}

export function GitHubStatsTicker({
	activity,
}: {
	activity: Promise<GitHubActivity>;
}) {
	return (
		<ErrorBoundary fallback={<UnavailableTicker />}>
			<Await promise={activity} fallback={<PendingTicker />}>
				{(activity) => <Ticker activity={activity} />}
			</Await>
		</ErrorBoundary>
	);
}
