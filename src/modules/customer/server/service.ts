import { NotFoundError, ConflictError, InternalError } from '@/server/errors';
import { customerRepository } from './repository';
import { blankToNull } from '@/libs/string';
import { isForeignKeyViolation } from '@/server/utils/db-errors';
import type { TCreateCustomerRequest, TUpdateCustomerRequest } from '../contracts';

export class CustomerService {
	async getAllCustomers(options?: { page?: number; limit?: number; search?: string }) {
		const { page = 1, limit = 10, search } = options || {};

		const [customers, total] = await Promise.all([
			customerRepository.findAll({ page, limit, search }),
			customerRepository.count(search),
		]);

		return { data: customers, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
	}

	async getCustomerById(id: string) {
		const customer = await customerRepository.findById(id);

		if (!customer) {
			throw new NotFoundError('Customer');
		}

		return customer;
	}

	async createCustomer(data: TCreateCustomerRequest & { created_by?: string }) {
		const email = blankToNull(data.email)?.toLowerCase() ?? null;
		await this.assertEmailAvailable(email);

		return customerRepository.create({
			name: data.name.trim(),
			email,
			phone: blankToNull(data.phone),
			company: blankToNull(data.company),
			address: blankToNull(data.address),
			notes: blankToNull(data.notes),
			is_active: data.is_active,
			created_by: data.created_by,
		});
	}

	async updateCustomer(id: string, data: TUpdateCustomerRequest & { updated_by?: string }) {
		await this.getCustomerById(id);

		const rawEmail = blankToNull(data.email);
		const email = rawEmail ? rawEmail.toLowerCase() : rawEmail;
		await this.assertEmailAvailable(email, id);

		const customer = await customerRepository.update(id, {
			name: data.name?.trim(),
			email,
			phone: blankToNull(data.phone),
			company: blankToNull(data.company),
			address: blankToNull(data.address),
			notes: blankToNull(data.notes),
			is_active: data.is_active,
			updated_by: data.updated_by,
		});

		if (!customer) {
			throw new InternalError('Failed to update customer');
		}

		return customer;
	}

	async deleteCustomer(id: string) {
		await this.getCustomerById(id);

		const deleted = await customerRepository.delete(id).catch((error) => {
			if (isForeignKeyViolation(error)) {
				throw new ConflictError('Customer is used by other records. Deactivate the customer instead.');
			}
			throw error;
		});

		if (!deleted) {
			throw new InternalError('Failed to delete customer');
		}
	}

	private async assertEmailAvailable(email: string | null | undefined, excludeId?: string) {
		if (!email) return;

		const existing = await customerRepository.findByEmail(email);
		if (existing && existing.id !== excludeId) {
			throw new ConflictError('Customer email already exists');
		}
	}
}

export const customerService = new CustomerService();
