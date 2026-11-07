interface Props {
	title: string;
	description?: React.ReactNode;
}

export function PageHeader({ title, description }: Props) {
	return (
		<header className="py-16 text-center sm:py-24">
			<div>
				<h1 className="mx-auto max-w-lg text-3xl font-bold text-pretty text-fg-highlighted text-shadow-md sm:text-4xl lg:text-5xl">
					{title}
				</h1>
			</div>
			{description && (
				<div>
					<p className="mx-auto mt-6 max-w-xl text-balance text-fg-muted">
						{description}
					</p>
				</div>
			)}
		</header>
	);
}
