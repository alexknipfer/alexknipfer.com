import { createFileRoute } from "@tanstack/react-router";
import { ExperienceRow } from "#/components/ExperienceRow";
import { ActiveRepos } from "#/components/GitHubActivity/ActiveRepos";
import { GitHubStatsTicker } from "#/components/GitHubActivity/GitHubStatsTicker";
import { SectionHeader } from "#/components/SectionHeader";
import { educationDetails, jobItems } from "#/lib/experience";
import { getGitHubActivity } from "#/lib/github/github.functions";
import { seo } from "#/lib/seo";
import type { GitHubActivity } from "#/types/github";

export const Route = createFileRoute("/")({
	head: () =>
		seo({
			path: "/",
			description:
				"Full stack engineer in Cincinnati. Live GitHub activity and where I've worked.",
		}),
	loader: () => ({
		// Not awaited: both consumers render their own placeholder while this
		// resolves, so the shell flushes first and the data streams in.
		githubActivity: getGitHubActivity(),
	}),
	component: Home,
});

const GITHUB_PROFILE = "https://github.com/alexknipfer";

function Hero() {
	return (
		<section
			id="top"
			className="flex flex-col gap-8 py-12 sm:gap-10 sm:py-16 lg:py-20"
		>
			<p className="text-label">Full stack engineer · Cincinnati, OH</p>

			<div className="flex items-end justify-between gap-6">
				<h1 className="max-w-[18ch] text-[clamp(2.75rem,8vw,5.5rem)] font-medium leading-[0.92] tracking-[-0.045em] text-fg-highlighted text-pretty">
					Alexander Knipfer
				</h1>
				<img
					src="/static/images/profile.jpeg"
					width={96}
					height={96}
					alt="Alex Knipfer"
					fetchPriority="high"
					className="hidden size-20 shrink-0 rounded-full object-cover ring ring-line ring-offset-2 ring-offset-surface sm:block lg:size-24"
				/>
			</div>

			<div className="flex flex-col gap-3">
				<p className="max-w-xl text-pretty text-base text-fg sm:text-lg">
					I'm Alex Knipfer, a Senior Full Stack Engineer at{" "}
					<a
						href="https://ascendum.com"
						target="_blank"
						rel="noopener noreferrer"
						className="link-animation font-medium text-fg-highlighted"
					>
						Ascendum Solutions
					</a>{" "}
					based in Cincinnati, Ohio. I'm passionate about building modern web
					applications and exploring new technologies.
				</p>
			</div>

			<nav aria-label="Elsewhere" className="flex flex-wrap gap-x-6 gap-y-2">
				<a
					href={GITHUB_PROFILE}
					target="_blank"
					rel="noopener noreferrer"
					className="text-label link-animation inline-flex items-center text-fg-highlighted"
				>
					GitHub ↗
				</a>
				<a
					href="mailto:alexanderknipfer@gmail.com?subject=Reaching%20out%20from%20alexknipfer.com"
					className="text-label link-animation inline-flex items-center text-fg-highlighted"
				>
					Email ↗
				</a>
			</nav>
		</section>
	);
}

function GitHub({ activity }: { activity: Promise<GitHubActivity> }) {
	return (
		<section
			id="github"
			className="scroll-mt-28 border-t border-line py-12 sm:py-16"
		>
			<SectionHeader
				index="01"
				title="On GitHub"
				action={
					<a
						href={`${GITHUB_PROFILE}?tab=repositories&sort=updated`}
						target="_blank"
						rel="noopener noreferrer"
						className="text-label link-animation text-fg-highlighted"
					>
						All repos ↗
					</a>
				}
			/>
			<div className="mt-8">
				<ActiveRepos activity={activity} />
			</div>
		</section>
	);
}

function Experience() {
	return (
		<section
			id="experience"
			className="scroll-mt-28 border-t border-line py-12 sm:py-16"
		>
			<SectionHeader
				index="02"
				title="Experience"
				description="Nine years of building software, currently at Ascendum."
			/>
			<div className="mt-6 flex flex-col">
				{jobItems.map((job) => (
					<ExperienceRow key={job.organizationName} {...job} />
				))}
				<ExperienceRow {...educationDetails} />
			</div>
		</section>
	);
}

function Home() {
	const { githubActivity } = Route.useLoaderData();

	return (
		<>
			<Hero />
			<GitHubStatsTicker activity={githubActivity} />
			<GitHub activity={githubActivity} />
			<Experience />
		</>
	);
}
