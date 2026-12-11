import { ConflictError } from '@/server/errors';
import { registerInvoiceSettlement } from '../../invoice/server/public';
import { paymentRepository } from './repository';

// Loaded at start-up (see _generated/routes). Plugs payments into the invoice module: invoice status now follows the money received
registerInvoiceSettlement({
	recordPayment: (invoiceId) => ({ url: `/gundala-admin/d/payment?record=${invoiceId}`, permission: 'menu.payment.manage' }),

	paidAmounts: (invoiceIds) => paymentRepository.paidAmounts(invoiceIds),

	async assertManualAction(tx, invoice, action) {
		if (action === 'pay') {
			// An invoice of zero has nothing to record
			if (invoice.total > 0) throw new ConflictError('Record a payment to mark this invoice as paid');
			return;
		}

		const { paid } = await paymentRepository.summary(tx, invoice.id);
		if (paid > 0) {
			throw new ConflictError('This invoice has payments. Void them first.');
		}
	},
});
