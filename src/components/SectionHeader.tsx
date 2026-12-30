import { Heading } from "#/components/Heading";

interface Props {
	title: string;
	index?: string;
	description?: React.ReactNode;
	action?: React.ReactNode;
}

export function SectionHeader({ title, index, description, action }: Props) {
	return (
		<div className="flex flex-col gap-3">
			<div className="flex items-baseline gap-3">
				{index && <span className="text-label shrink-0">{index}</span>}
				<Heading level="h2" className="shrink-0">
					{title}
				</Heading>
				<span aria-hidden="true" className="h-px min-w-4 flex-1 bg-line" />
				{action && <div className="shrink-0">{action}</div>}
			</div>
			{description && (
				<p className="max-w-prose text-sm text-balance text-fg-muted">
					{description}
				</p>
			)}
		</div>
	);
}
