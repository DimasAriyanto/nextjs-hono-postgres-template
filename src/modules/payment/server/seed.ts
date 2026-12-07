import { settingService } from '@/server/services';
import { todayIn } from '@/libs/dayjs';
import type { TModuleSeed } from '@/types/module';
import { invoiceRepository } from '../../invoice/server/repository';
import { paymentRepository } from './repository';
import { paymentService } from './service';
import './settlement';

const seed: TModuleSeed = async () => {
	if ((await paymentRepository.count({})) > 0) return 'skipped, already has data';

	const [issued, settings] = await Promise.all([invoiceRepository.findIssued(), settingService.getSettings()]);
	const [first, second] = issued.filter((invoice) => invoice.currency === settings.currency && invoice.total > 0);
	if (!first) return 'skipped, needs an issued invoice';

	const paid_on = todayIn(settings.timezone);
	// An installment on the oldest invoice, the next one settled in full
	await paymentService.recordPayment({ invoice_id: first.id, paid_on, amount: Math.floor(first.total * 0.4), method: 'cash' });
	if (second) {
		await paymentService.recordPayment({ invoice_id: second.id, paid_on, amount: second.total, method: 'bank_transfer', reference: 'DEMO-TRF' });
	}

	return second ? '2 payments' : '1 payment';
};

export default seed;
