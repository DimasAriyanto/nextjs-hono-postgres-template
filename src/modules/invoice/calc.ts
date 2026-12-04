/**
 * Invoice arithmetic, shared by the server (authoritative) and the form preview.
 *
 * Done on integers (cents, thousandths of a unit, hundredths of a percent) with BigInt so no
 * floating point error or overflow creeps into money. Every amount is rounded half-up to the
 * currency's smallest displayed unit, so the printed lines always add up to the printed total.
 */

/** Largest value a numeric(15,2) column can hold */
export const MAX_AMOUNT = 9_999_999_999_999.99;

/** Matches how `formatCurrency` displays amounts: IDR has no decimals */
export const currencyDecimals = (currency: string) => (currency === 'IDR' ? 0 : 2);

const scaled = (value: number, factor: number) => BigInt(Math.round(value * factor));

/** Integer division rounding half up; both operands are non-negative */
const divideRound = (value: bigint, divisor: bigint) => (value + divisor / BigInt(2)) / divisor;

export function computeTotals(input: {
	items: { quantity: number; unit_price: number }[];
	discount: number;
	tax_rate: number;
	currency: string;
}) {
	// Smallest representable amount, in cents
	const step = BigInt(currencyDecimals(input.currency) === 0 ? 100 : 1);

	const lines = input.items.map(
		(item) => divideRound(scaled(item.quantity, 1000) * scaled(item.unit_price, 100), BigInt(1000) * step) * step,
	);
	const subtotal = lines.reduce((sum, line) => sum + line, BigInt(0));
	const discount = divideRound(scaled(input.discount, 100), step) * step;
	const discountExceedsSubtotal = discount > subtotal;
	const taxable = discountExceedsSubtotal ? BigInt(0) : subtotal - discount;
	const tax = divideRound(taxable * scaled(input.tax_rate, 100), BigInt(10000) * step) * step;

	const amount = (cents: bigint) => Number(cents) / 100;

	return {
		lines: lines.map(amount),
		subtotal: amount(subtotal),
		discount: amount(discount),
		tax_amount: amount(tax),
		total: amount(taxable + tax),
		discountExceedsSubtotal,
	};
}
