import clsx from "clsx";

interface Props {
	children: (copyIndex: number) => React.ReactNode;
	repeat?: number;
	className?: string;
}

export function Marquee({ children, repeat = 4, className }: Props) {
	return (
		<div
			className={clsx(
				"group relative flex gap-(--gap) overflow-hidden [--gap:--spacing(10)]",
				className,
			)}
		>
			{Array.from({ length: repeat }, (_, copyIndex) => (
				<div
					// biome-ignore lint/suspicious/noArrayIndexKey: copies are static and never reorder
					key={copyIndex}
					aria-hidden={copyIndex > 0 || undefined}
					className="flex min-w-max shrink-0 animate-marquee items-center gap-(--gap) backface-hidden group-hover:[animation-play-state:paused]"
				>
					{children(copyIndex)}
				</div>
			))}
		</div>
	);
}
