import { cn } from '@/libs/utils';
import type { TTheme } from '@/modules/page-builder/site-contracts';

/** Small drawings of the header and footer layouts, to choose by shape */

const Line = ({ className }: { className?: string }) => <span className={cn('bg-foreground/20 block h-1 rounded-full', className)} />;

const Brand = ({ tagline }: { tagline?: boolean }) => (
	<span className="grid shrink-0 gap-1">
		<span className="bg-foreground/70 block h-2.5 w-9 rounded-xs" />
		{tagline && <Line className="w-12" />}
	</span>
);

const Nav = () => (
	<span className="flex min-w-0 items-center gap-1.5">
		<Line className="h-1.5 w-5" />
		<Line className="h-1.5 w-6" />
		<Line className="h-1.5 w-4" />
	</span>
);

const Actions = ({ count }: { count: number }) => (
	<span className="flex shrink-0 items-center gap-1">
		{count > 0 && <span className="border-foreground/60 bg-foreground/60 block h-4 w-8 rounded-sm border" />}
		{count > 1 && <span className="border-foreground/30 bg-background block h-4 w-8 rounded-sm border" />}
	</span>
);

export function HeaderSchematic({ layout, actions, className }: { layout: TTheme['headerLayout']; actions: number; className?: string }) {
	return (
		<span aria-hidden="true" className={cn('bg-background flex h-20 w-full flex-col justify-center overflow-hidden rounded-sm border', className)}>
			{layout === 'classic' && (
				<span className="flex items-center justify-between gap-3 px-3">
					<Brand />
					<span className="flex items-center gap-2">
						<Nav />
						<Actions count={actions} />
					</span>
				</span>
			)}
			{layout === 'stacked' && (
				<>
					<span className="bg-muted/60 flex items-center justify-between gap-3 border-b px-3 py-1">
						<span className="flex gap-1.5">
							<Line className="w-5" />
							<Line className="w-4" />
						</span>
						<Line className="w-3" />
					</span>
					<span className="flex flex-1 items-center justify-between gap-3 px-3">
						<Brand tagline />
						<Actions count={actions} />
					</span>
					<span className="bg-muted/60 flex justify-end border-t px-3 py-1.5">
						<Nav />
					</span>
				</>
			)}
			{layout === 'centered' && (
				<>
					<span className="flex flex-1 items-center justify-between gap-3 px-3">
						<Brand tagline />
						<Actions count={actions} />
					</span>
					<span className="flex justify-center border-t px-3 py-2">
						<Nav />
					</span>
				</>
			)}
			{layout === 'actions' && (
				<span className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-3">
					<Nav />
					<Brand />
					<span className="justify-self-end">
						<Actions count={actions} />
					</span>
				</span>
			)}
		</span>
	);
}

type TFooterOptions = Pick<TTheme, 'footerMenuColumns' | 'showFooterMenu' | 'showFooterMap' | 'showSocialLinks' | 'showCopyright'>;

export function FooterSchematic({ layout, options, className }: { layout: TTheme['footerLayout']; options: TFooterOptions; className?: string }) {
	const social = options.showSocialLinks && (
		<span className="flex gap-1">
			{[1, 2, 3].map((item) => (
				<span key={item} className="border-foreground/20 bg-background block size-3 rounded-sm border" />
			))}
		</span>
	);
	const contact = (
		<span className="grid gap-1">
			<Line className="w-16" />
			<Line className="w-12" />
		</span>
	);
	const navigation = (
		<span className="flex w-full min-w-0 flex-wrap gap-2">
			{options.showFooterMenu && (
				<span className="grid min-w-20 flex-1 content-start gap-2" style={{ gridTemplateColumns: `repeat(${options.footerMenuColumns}, minmax(0, 1fr))` }}>
					{Array.from({ length: options.footerMenuColumns }, (_, column) => (
						<span key={column} className="grid content-start gap-1">
							<Line className="bg-foreground/40 h-1.5 w-4/5" />
							<Line className="w-full" />
							<Line className="w-3/4" />
						</span>
					))}
				</span>
			)}
			{options.showFooterMap && (
				<span className="bg-background/70 grid h-9 min-w-20 flex-1 place-items-center rounded-sm border">
					<span className="border-primary/60 bg-background block size-3 rounded-full border-2" />
				</span>
			)}
		</span>
	);
	const copyright = options.showCopyright && <Line className="w-20" />;

	return (
		<span aria-hidden="true" className={cn('bg-muted/45 flex min-h-28 w-full flex-col justify-between gap-2 overflow-hidden rounded-sm border p-3', className)}>
			{layout === 'columns' && (
				<>
					<span className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
						<span className="grid gap-2">
							<Brand tagline />
							{social}
							{contact}
						</span>
						{navigation}
					</span>
					<span className="flex min-h-3 items-center border-t pt-2">{copyright}</span>
				</>
			)}
			{layout === 'compact' && (
				<>
					<span className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
						<Brand />
						{navigation}
					</span>
					<span className="flex items-center justify-between gap-3 border-t pt-2">
						<span>{copyright}</span>
						<span className="grid justify-items-end gap-1">
							{social}
							{contact}
						</span>
					</span>
				</>
			)}
			{layout === 'centered' && (
				<span className="grid justify-items-center gap-2">
					<Brand tagline />
					{navigation}
					{social}
					{contact}
					<span className="flex w-full justify-center border-t pt-2">{copyright}</span>
				</span>
			)}
		</span>
	);
}
