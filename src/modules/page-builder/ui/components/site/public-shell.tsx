/** The frame of the listing and detail pages that are not built from sections */
export function PublicShell({ title, intro, children }: { title: string; intro?: React.ReactNode; children: React.ReactNode }) {
	return (
		<div className="@container mx-auto w-full max-w-7xl px-4 py-12">
			<header className="mb-8">
				<h1 className="text-3xl font-bold">{title}</h1>
				{intro && <p className="text-muted-foreground mt-2 max-w-2xl">{intro}</p>}
			</header>
			{children}
		</div>
	);
}
