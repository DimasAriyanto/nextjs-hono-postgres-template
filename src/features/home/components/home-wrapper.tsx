import type { TSetting } from '@/contracts';
import { BannerSection } from './banner-section';

interface HomeWrapperProps {
	settings: TSetting;
}

export function HomeWrapper({ settings }: HomeWrapperProps) {
	return <BannerSection banners={settings.banners} displayMode={settings.banner_display_mode} />;
}
