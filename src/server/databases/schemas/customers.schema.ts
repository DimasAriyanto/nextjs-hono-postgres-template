import * as t from 'drizzle-orm/pg-core';
import { pgTable } from 'drizzle-orm/pg-core';

export const CustomersTable = pgTable('customers', {
	id: t.uuid('id').defaultRandom().primaryKey(),
	name: t.varchar('name', { length: 255 }).notNull(),
	email: t.varchar('email', { length: 255 }).unique(),
	phone: t.varchar('phone', { length: 30 }),
	company: t.varchar('company', { length: 255 }),
	address: t.text('address'),
	notes: t.text('notes'),
	// Deactivate instead of delete once a customer has transaction history
	is_active: t.boolean('is_active').notNull().default(true),
	created_at: t.timestamp('created_at', { mode: 'string' }).notNull().defaultNow(),
	created_by: t.varchar('created_by'),
	updated_at: t.timestamp('updated_at', { mode: 'string' }).notNull().defaultNow(),
	updated_by: t.varchar('updated_by'),
});

export type TSelectCustomer = typeof CustomersTable.$inferSelect;
export type TInsertCustomer = typeof CustomersTable.$inferInsert;
