'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { Icon, type IconName } from '@/components/icon';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/libs/utils';
import type { TSiteButton, TSiteLink } from '@/types/site';

const target = (item: { newTab: boolean }) => (item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {});

export function isNavActive(pathname: string, href: string | null) {
	return !!href && href !== '/' && (pathname === href || pathname.startsWith(`${href}/`));
}

const underline = (active: boolean) =>
	cn(
		'flex items-center gap-1 border-b-2 py-1 transition-colors',
		active ? 'border-primary text-foreground' : 'text-muted-foreground hover:text-foreground hover:border-border border-transparent',
	);

function Entry({ item, className }: { item: TSiteLink; className?: string }) {
	const body = (
		<span className="block">
			<span className="block">{item.title}</span>
			{item.description && item.mega && <span className="text-muted-foreground block text-xs font-normal">{item.description}</span>}
		</span>
	);

	return (
		<DropdownMenuItem asChild={!!item.href} disabled={!item.href} className={cn('cursor-pointer data-[disabled]:opacity-100', className)}>
			{item.href ? (
				<Link href={item.href} {...target(item)}>
					{body}
				</Link>
			) : (
				body
			)}
		</DropdownMenuItem>
	);
}

/** The links of the header, with dropdowns and mega menus for those that have children */
export function SiteNav({ items, className }: { items: TSiteLink[]; className?: string }) {
	const pathname = usePathname();

	return (
		<nav className={cn('flex flex-wrap items-center gap-6 text-sm font-medium', className)}>
			{items.map((item) => {
				const active = isNavActive(pathname, item.href) || item.children.some((child) => isNavActive(pathname, child.href));

				if (item.children.length === 0) {
					return (
						<Link key={item.id} href={item.href ?? '#'} {...target(item)} className={underline(active)}>
							{item.title}
						</Link>
					);
				}

				return (
					<DropdownMenu key={item.id}>
						<DropdownMenuTrigger className={cn(underline(active), 'outline-none')}>
							{item.title}
							<ChevronDown className="size-3.5" />
						</DropdownMenuTrigger>
						<DropdownMenuContent align="start" className={item.mega ? 'grid w-[min(90vw,640px)] grid-cols-3 gap-2 p-3' : 'w-56'}>
							{item.href && <Entry item={{ ...item, description: '' }} className={cn('font-semibold', item.mega && 'col-span-3')} />}
							{item.children.map((child) => (
								<div key={child.id}>
									<Entry item={{ ...child, mega: item.mega }} className={cn(item.mega && 'font-semibold')} />
									{child.children.map((grandchild) => (
										<Entry key={grandchild.id} item={{ ...grandchild, mega: item.mega }} className="pl-5 font-normal" />
									))}
								</div>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
				);
			})}
		</nav>
	);
}

/** The same links as one indented list, for the phone menu */
export function SiteNavList({ items, onNavigate, depth = 0 }: { items: TSiteLink[]; onNavigate: () => void; depth?: number }) {
	const pathname = usePathname();

	return (
		<ul className={cn('space-y-1', depth > 0 && 'border-border ml-4 border-l pl-2')}>
			{items.map((item) => (
				<li key={item.id}>
					{item.href ? (
						<Button variant={isNavActive(pathname, item.href) ? 'secondary' : 'ghost'} asChild className="h-11 w-full justify-start">
							<Link href={item.href} {...target(item)} onClick={onNavigate}>
								{item.title}
							</Link>
						</Button>
					) : (
						<p className="text-muted-foreground px-4 py-2 text-sm font-medium">{item.title}</p>
					)}
					{item.children.length > 0 && <SiteNavList items={item.children} onNavigate={onNavigate} depth={depth + 1} />}
				</li>
			))}
		</ul>
	);
}

export function SiteButtons({ buttons, className, onNavigate }: { buttons: TSiteButton[]; className?: string; onNavigate?: () => void }) {
	return buttons.map((button) => {
		const iconOnly = button.size.startsWith('icon');
		const icon = button.icon || (iconOnly ? 'MousePointerClick' : '');

		return (
			<Button key={button.id} variant={button.variant} size={button.size} asChild className={className}>
				<a href={button.url} {...target(button)} onClick={onNavigate} {...(iconOnly && { 'aria-label': button.label, title: button.label })}>
					{icon && <Icon name={icon as IconName} />}
					{!iconOnly && button.label}
				</a>
			</Button>
		);
	});
}
