import { Anchor } from "#/components/Anchor";
import { List } from "#/components/List";
import type { ExperienceEntry } from "#/lib/experience";

export function ExperienceRow({
	organizationName,
	timeframe,
	websiteUrl,
	title,
	listItems,
}: ExperienceEntry) {
	return (
		<div className="border-t border-line py-4 first:border-t-0">
			<div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline">
				<span className="text-label">{timeframe}</span>
				<span className="min-w-0 text-pretty text-sm text-fg-highlighted">
					<span className="font-medium">{title}</span>
					<span className="text-fg-muted"> @ </span>
					<Anchor href={websiteUrl} className="text-sm">
						{organizationName}
					</Anchor>
				</span>
			</div>
			<div className="mt-3 sm:pl-36">
				<List listItems={listItems} />
			</div>
		</div>
	);
}
