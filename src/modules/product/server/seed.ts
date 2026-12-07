import type { TModuleSeed } from '@/types/module';
import { productCategoryService } from './category.service';
import { productRepository } from './repository';
import { productService } from './service';

const CATALOGUE = {
	Jasa: [
		{ type: 'service', sku: 'JS-001', name: 'Potong Rambut', price: 75000, unit: 'sesi' },
		{ type: 'service', sku: 'JS-002', name: 'Perawatan Wajah', price: 150000, unit: 'sesi' },
		{ type: 'service', sku: 'JS-003', name: 'Konsultasi', price: 250000, unit: 'jam' },
		{ type: 'service', sku: 'JS-004', name: 'Pembuatan Website', price: 3500000, unit: 'paket' },
	],
	Barang: [
		{ type: 'product', sku: 'BR-001', name: 'Sampo 250ml', price: 45000, unit: 'botol' },
		{ type: 'product', sku: 'BR-002', name: 'Pomade', price: 65000, unit: 'pcs' },
		{ type: 'product', sku: 'BR-003', name: 'Serum Wajah', price: 120000, unit: 'botol' },
	],
} as const;

const seed: TModuleSeed = async () => {
	if ((await productRepository.count()) > 0) return 'skipped, already has data';

	const existing = await productCategoryService.getAllCategories();
	let total = 0;

	for (const [name, products] of Object.entries(CATALOGUE)) {
		const category = existing.find((candidate) => candidate.name === name) ?? (await productCategoryService.createCategory({ name }));
		for (const product of products) {
			await productService.createProduct({ ...product, category_id: category.id, is_active: true });
			total += 1;
		}
	}

	return `${total} products`;
};

export default seed;
