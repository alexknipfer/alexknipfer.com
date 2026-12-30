import { Anchor } from "#/components/Anchor";
import { List } from "#/components/List";
import type { ExperienceEntry } from "#/lib/experience";

interface Props extends ExperienceEntry {
	defaultOpen?: boolean;
}

export function ExperienceDetails({
	organizationName,
	timeframe,
	websiteUrl,
	title,
	listItems,
	defaultOpen = false,
}: Props) {
	return (
		<details
			name="experience"
			open={defaultOpen}
			className="group border-t border-line first:border-t-0"
		>
			<summary className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 py-4 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-baseline [&::-webkit-details-marker]:hidden">
				<span className="text-label col-start-1 row-start-1">{timeframe}</span>
				<span className="col-span-2 col-start-1 row-start-2 min-w-0 text-pretty text-sm text-fg-highlighted sm:col-span-1 sm:col-start-2 sm:row-start-1">
					<span className="font-medium">{title}</span>
					<span className="text-fg-muted"> @ </span>
					<Anchor
						href={websiteUrl}
						className="text-sm"
						onClick={(event) => event.stopPropagation()}
					>
						{organizationName}
					</Anchor>
				</span>
				<span
					aria-hidden="true"
					className="col-start-2 row-start-1 justify-self-end text-fg-dimmed transition-transform duration-300 group-open:rotate-45 sm:col-start-3"
				>
					+
				</span>
			</summary>
			<div className="pb-5 sm:pl-36">
				<List listItems={listItems} />
			</div>
		</details>
	);
}
