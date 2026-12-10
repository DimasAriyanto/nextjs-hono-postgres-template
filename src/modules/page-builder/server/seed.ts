import type { TModuleSeed } from '@/types/module';
import { DEFAULT_CONTENT_LOCALE } from '@/i18n/config';
import type { TElementType, TPageBlock, TPageElement, TPageSection } from '../contracts';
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

const blockSection = (block: TPageBlock, settings: Partial<TPageSection['settings']> = {}): TPageSection => ({
	id: nextId(),
	settings: { background: 'none', padding: 'md', width: 'contained', ...settings },
	block,
	columns: [],
});

/** Shows the components that need no uploaded pictures */
const showcase = (): TPageSection[] => [
	blockSection(
		{
			type: 'carousel',
			minHeight: 420,
			autoplay: 5,
			showArrows: true,
			showDots: true,
			items: [
				{ imageUrl: '', imageAlt: '', subtitle: 'Carousel', title: 'Slide pertama', text: 'Tambahkan gambar lewat pengaturan slide.', linkLabel: '', linkUrl: '' },
				{ imageUrl: '', imageAlt: '', subtitle: 'Carousel', title: 'Slide kedua', text: 'Berpindah otomatis setiap 5 detik.', linkLabel: 'Hubungi kami', linkUrl: '/contact' },
			],
		},
		{ padding: 'none', width: 'full' },
	),
	section({}, [element('table-of-contents', { title: 'Daftar isi' })]),
	section({}, [
		element('heading', { text: 'Alur kerja', level: 2 }),
		element('pipeline', {
			direction: 'horizontal',
			items: [
				{ title: 'Konsultasi', text: 'Ceritakan kebutuhan Anda.' },
				{ title: 'Pengerjaan', text: 'Kami susun dan kabari progresnya.' },
				{ title: 'Serah terima', text: 'Hasil diuji bersama.' },
			],
		}),
		element('heading', { text: 'Angka', level: 2 }),
		element('info-grid', {
			columns: 3,
			items: [
				{ label: 'Berdiri', value: '2020' },
				{ label: 'Proyek', value: '120+' },
				{ label: 'Kota', value: '8' },
			],
		}),
		element('table', { header: true, caption: 'Contoh paket', rows: [['Paket', 'Isi'], ['Dasar', '1 halaman'], ['Lengkap', '10 halaman']] }),
	]),
	blockSection({ type: 'separator', label: 'Perjalanan kami', line: 'solid', align: 'center' }, { padding: 'sm' }),
	blockSection({
		type: 'milestones',
		heading: '',
		variant: 'timeline',
		items: [
			{ period: '2020', title: 'Mulai', text: 'Proyek pertama.' },
			{ period: '2024', title: 'Tumbuh', text: 'Tim bertambah.' },
		],
	}),
	blockSection(
		{
			type: 'card-carousel',
			heading: 'Layanan',
			perView: 3,
			items: ['Konsultasi', 'Implementasi', 'Pelatihan', 'Pemeliharaan'].map((title) => ({
				imageUrl: '',
				title,
				text: 'Deskripsi singkat layanan.',
				linkUrl: '',
				linkLabel: '',
			})),
		},
		{ background: 'muted' },
	),
	section({}, [
		element('heading', { text: 'Kata pelanggan', level: 2 }, 'center'),
		element('testimonials', {
			items: [
				{ quote: 'Pengerjaannya rapi dan tepat waktu.', name: 'Sari', role: 'Pemilik toko', imageUrl: '' },
				{ quote: 'Mudah diubah sendiri.', name: 'Budi', role: 'Staf pemasaran', imageUrl: '' },
			],
		}),
	]),
];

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

	const components = await pageService.createPage({
		title: 'Contoh Komponen',
		slug: 'contoh-komponen',
		locale: DEFAULT_CONTENT_LOCALE,
		is_home: false,
		document: { sections: showcase() },
	});
	await pageService.publish(components.id);

	return '3 pages (home and component showcase published, one draft)';
};

export default seed;
