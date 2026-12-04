import { NotFoundError, ConflictError, InternalError } from '@/server/errors';
import { productCategoryRepository } from './category.repository';

export class ProductCategoryService {
	async getAllCategories() {
		return productCategoryRepository.findAll();
	}

	async getCategoryById(id: string) {
		const category = await productCategoryRepository.findById(id);

		if (!category) {
			throw new NotFoundError('Category');
		}

		return category;
	}

	async createCategory(data: { name: string; created_by?: string }) {
		const name = data.name.trim();
		await this.assertNameAvailable(name);

		return productCategoryRepository.create({ name, created_by: data.created_by });
	}

	async updateCategory(id: string, data: { name: string; updated_by?: string }) {
		await this.getCategoryById(id);

		const name = data.name.trim();
		await this.assertNameAvailable(name, id);

		const category = await productCategoryRepository.update(id, { name, updated_by: data.updated_by });

		if (!category) {
			throw new InternalError('Failed to update category');
		}

		return category;
	}

	/**
	 * Delete category — products referencing it fall back to uncategorized (`ON DELETE SET NULL`)
	 */
	async deleteCategory(id: string) {
		await this.getCategoryById(id);

		if (!(await productCategoryRepository.delete(id))) {
			throw new InternalError('Failed to delete category');
		}
	}

	private async assertNameAvailable(name: string, excludeId?: string) {
		const existing = await productCategoryRepository.findByName(name);
		if (existing && existing.id !== excludeId) {
			throw new ConflictError('Category name already exists');
		}
	}
}

export const productCategoryService = new ProductCategoryService();
