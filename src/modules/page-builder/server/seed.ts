import type { TModuleSeed } from '@/types/module';
import { DEFAULT_CONTENT_LOCALE } from '@/i18n/config';
import type { TElementType, TPageElement, TPageSection } from '../contracts';
import { pageRepository } from './repository';
import { pageService } from './service';

let ids = 0;
const nextId = () => `demo-${++ids}`;

const element = <T extends TElementType>(type: T, content: Extract<TPageElement, { type: T }>['content'], align: 'left' | 'center' = 'left') =>
	({ id: nextId(), type, settings: { align }, content }) as TPageElement;

function section(settings: Partial<TPageSection['settings']>, ...columns: TPageElement[][]): TPageSection {
	const desktop = 12 / columns.length;

	return {
		id: nextId(),
		settings: { background: 'none', padding: 'md', width: 'contained', ...settings },
		columns: columns.map((elements) => ({ id: nextId(), width: { desktop, tablet: columns.length > 1 ? 6 : 12, mobile: 12 }, elements })),
	};
}

const feature = (title: string, text: string) => [
	element('heading', { text: title, level: 3 }, 'center'),
	element('paragraph', { text }, 'center'),
];

const seed: TModuleSeed = async () => {
	if ((await pageRepository.count()) > 0) return 'skipped, already has data';

	const home = await pageService.createPage({
		title: 'Beranda',
		slug: 'beranda',
		locale: DEFAULT_CONTENT_LOCALE,
		is_home: true,
		seo_description: 'Contoh halaman depan yang dibuat dengan page builder.',
		document: {
			sections: [
				section({ background: 'primary', padding: 'lg' }, [
					element('badge', { text: 'Data demo' }, 'center'),
					element('heading', { text: 'Selamat datang', level: 1 }, 'center'),
					element('paragraph', { text: 'Halaman ini dibuat dengan page builder. Ubah isinya lewat menu Website, Pages.' }, 'center'),
					element('button', { label: 'Hubungi kami', url: '/contact', variant: 'primary', newTab: false }, 'center'),
				]),
				section(
					{ padding: 'lg' },
					feature('Cepat', 'Susun halaman dari section, kolom, dan elemen.'),
					feature('Aman', 'Perubahan baru terlihat pengunjung setelah dipublish.'),
					feature('Responsif', 'Lebar kolom diatur terpisah untuk desktop, tablet, dan ponsel.'),
				),
				section({ background: 'muted' }, [
					element('heading', { text: 'Pertanyaan umum', level: 2 }, 'center'),
					element('accordion', {
						items: [
							{ title: 'Bagaimana mengganti halaman depan?', text: 'Aktifkan "Home page" pada halaman yang diinginkan, lalu publish.' },
							{ title: 'Apakah draft terlihat pengunjung?', text: 'Tidak. Hanya versi yang sudah dipublish yang tampil.' },
						],
					}),
				]),
			],
		},
	});
	await pageService.publish(home.id);

	await pageService.createPage({
		title: 'Layanan',
		slug: 'layanan',
		locale: DEFAULT_CONTENT_LOCALE,
		is_home: false,
		document: { sections: [section({}, [element('heading', { text: 'Layanan kami', level: 1 }), element('list', { items: ['Konsultasi', 'Implementasi', 'Pelatihan'], ordered: false })])] },
	});

	return '2 pages (home published, one draft)';
};

export default seed;
