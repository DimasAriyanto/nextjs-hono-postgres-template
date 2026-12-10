import type { Metadata } from 'next';
import { PagePreview } from '@/modules/page-builder/ui/components/page-preview';

export async function generateMetadata(): Promise<Metadata> {
	return { title: 'Preview', robots: { index: false, follow: false } };
}

export default function PagePreviewPage() {
	return <PagePreview />;
}
