import * as t from 'drizzle-orm/pg-core';
import { pgTable } from 'drizzle-orm/pg-core';

export const __Pascals__Table = pgTable('__snakes__', {
	id: t.uuid('id').defaultRandom().primaryKey(),
	name: t.varchar('name', { length: 255 }).notNull(),
	description: t.text('description'),
	is_active: t.boolean('is_active').notNull().default(true),
	created_at: t.timestamp('created_at', { mode: 'string' }).notNull().defaultNow(),
	created_by: t.varchar('created_by'),
	updated_at: t.timestamp('updated_at', { mode: 'string' }).notNull().defaultNow(),
	updated_by: t.varchar('updated_by'),
});

export type TInsert__Pascal__ = typeof __Pascals__Table.$inferInsert;
export type TSelect__Pascal__ = typeof __Pascals__Table.$inferSelect;
