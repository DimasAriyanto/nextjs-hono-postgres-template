import type { TModuleSeed } from '@/types/module';
import { customerRepository } from './repository';
import { customerService } from './service';

// `.test` addresses can never reach a real inbox
const CUSTOMERS = [
	{ name: 'Budi Santoso', email: 'budi@demo.test', phone: '0812-1111-0001', company: 'PT Maju Jaya', address: 'Jl. Merdeka 10, Bandung' },
	{ name: 'Sari Wulandari', email: 'sari@demo.test', phone: '0812-1111-0002', address: 'Jl. Kenanga 4, Yogyakarta' },
	{ name: 'Andi Pratama', email: 'andi@demo.test', phone: '0812-1111-0003', company: 'CV Sinar Abadi' },
	{ name: 'Dewi Lestari', email: 'dewi@demo.test', phone: '0812-1111-0004' },
	{ name: 'Rudi Hartono', email: 'rudi@demo.test', phone: '0812-1111-0005', company: 'Toko Rudi' },
	{ name: 'Maya Anggraini', email: 'maya@demo.test', phone: '0812-1111-0006' },
];

const seed: TModuleSeed = async () => {
	if ((await customerRepository.count()) > 0) return 'skipped, already has data';

	for (const customer of CUSTOMERS) {
		await customerService.createCustomer({ ...customer, is_active: true });
	}

	return `${CUSTOMERS.length} customers`;
};

export default seed;
