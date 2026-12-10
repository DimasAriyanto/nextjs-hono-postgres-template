import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Icon } from '@/components/icon';
import { getSocialPlatform } from '@/components/social-platforms';
import { cn } from '@/libs/utils';
import type { TSetting } from '@/contracts';
import type { TSiteFooter, TSiteLink } from '@/types/site';

interface AppFooterProps {
	settings?: TSetting;
	site?: TSiteFooter;
}

const COLUMNS = ['', 'grid-cols-1', 'grid-cols-2', 'grid-cols-2 sm:grid-cols-3', 'grid-cols-2 sm:grid-cols-4'];

function FooterLink({ item, className }: { item: TSiteLink; className?: string }) {
	if (!item.href) return <span className={cn('text-foreground font-semibold', className)}>{item.title}</span>;

	return (
		<Link href={item.href} {...(item.newTab && { target: '_blank', rel: 'noopener noreferrer' })} className={cn('hover:text-foreground transition-colors', className)}>
			{item.title}
		</Link>
	);
}

export const AppFooter = ({ settings, site }: AppFooterProps) => {
	const t = useTranslations('footer');
	const appName = settings?.app_name ?? 'App';
	const year = new Date().getFullYear();
	const layout = site?.layout ?? 'columns';
	const centered = layout === 'centered';
	const socialLinks = site?.showSocialLinks === false ? [] : (settings?.social_links ?? []);
	const menu = site?.showMenu ? site.main : [];
	const address = [settings?.address, site?.address].filter(Boolean).join(', ');
	const small: TSiteLink[] = site?.secondary.length
		? site.secondary
		: [
			['/about', t('about')],
			['/contact', t('contactUs')],
			['/terms-of-service', t('terms')],
			['/privacy-policy', t('privacy')],
		].map(([href, title]) => ({ id: href, title, description: '', href, newTab: false, mega: false, children: [] }));

	const identity = (
		<div className={cn('space-y-3', centered && 'flex flex-col items-center text-center')}>
			<div className="flex items-center gap-2">
				{settings?.logo_url && <Image src={settings.logo_url} alt={appName} width={28} height={28} className="rounded object-contain" />}
				<span className="font-bold text-lg tracking-tight">{appName}</span>
			</div>
			{site?.tagline && <p className="text-sm font-medium">{site.tagline}</p>}
			{settings?.description && <p className="text-sm text-muted-foreground max-w-sm">{settings.description}</p>}
		</div>
	);

	const contact = (
		<ul className={cn('text-sm text-muted-foreground', layout === 'columns' ? 'space-y-2' : 'flex flex-wrap gap-x-6 gap-y-2', centered && 'justify-center')}>
			{settings?.contact_email && (
				<li className="flex items-center gap-2">
					<Mail className="size-4 shrink-0" />
					<a href={`mailto:${settings.contact_email}`} className="hover:text-foreground transition-colors">{settings.contact_email}</a>
				</li>
			)}
			{settings?.contact_phone && (
				<li className="flex items-center gap-2">
					<Phone className="size-4 shrink-0" />
					<a href={`tel:${settings.contact_phone}`} className="hover:text-foreground transition-colors">{settings.contact_phone}</a>
				</li>
			)}
			{address && (
				<li className="flex items-start gap-2">
					<MapPin className="size-4 shrink-0 mt-0.5" />
					<span>{address}</span>
				</li>
			)}
		</ul>
	);

	const navigation = menu.length > 0 && (
		<nav aria-label="Footer" className={cn('text-sm text-muted-foreground', layout === 'columns' ? cn('grid gap-6', COLUMNS[site!.menuColumns]) : 'flex flex-wrap gap-x-6 gap-y-2', centered && 'justify-center')}>
			{menu.map((item) => (
				<div key={item.id} className="space-y-2">
					<FooterLink item={item} className="block" />
					{layout === 'columns' && item.children.map((child) => <FooterLink key={child.id} item={child} className="block" />)}
				</div>
			))}
		</nav>
	);

	const social = socialLinks.length > 0 && (
		<div className={cn('flex flex-wrap gap-2', centered && 'justify-center')}>
			{socialLinks.map((link) => {
				const platform = getSocialPlatform(link.platform);
				return (
					<a
						key={`${link.platform}-${link.url}`}
						href={link.url}
						target="_blank"
						rel="noopener noreferrer"
						title={platform.label}
						className="flex items-center justify-center size-9 rounded-full border border-input text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
					>
						<Icon name={platform.icon} className="size-4" />
					</a>
				);
			})}
		</div>
	);

	const map = site?.mapUrl && (
		<iframe src={site.mapUrl} title="Map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-48 w-full rounded-md border border-border" />
	);

	return (
		<footer className="border-t border-border bg-background">
			{layout === 'columns' ? (
				<div className="container mx-auto px-4 md:px-6 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
					{identity}
					<div className="space-y-3">
						<h3 className="text-sm font-semibold">{t('contact')}</h3>
						{contact}
					</div>
					{navigation}
					{social && (
						<div className="space-y-3">
							<h3 className="text-sm font-semibold">{t('socialMedia')}</h3>
							{social}
						</div>
					)}
					{map && <div className="sm:col-span-2 lg:col-span-3">{map}</div>}
				</div>
			) : (
				<div className={cn('container mx-auto px-4 md:px-6 py-10 flex flex-col gap-6', centered && 'items-center text-center')}>
					{identity}
					{navigation}
					{contact}
					{social}
					{map}
				</div>
			)}

			<div className={cn('border-t border-border py-4 flex flex-col items-center gap-2 container mx-auto px-4 md:px-6', !centered && 'sm:flex-row sm:justify-between')}>
				<p className="text-center text-xs text-muted-foreground">
					{site?.showCopyright === false ? '' : site?.copyrightText || `© ${year} ${appName}. ${t('rights')}`}
				</p>
				<div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
					{small.map((item) => (
						<FooterLink key={item.id} item={item} />
					))}
				</div>
			</div>
		</footer>
	);
};
