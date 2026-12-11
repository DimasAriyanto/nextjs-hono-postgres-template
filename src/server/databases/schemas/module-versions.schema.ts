import { integer, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';

/** The version of each module that this database's data has been brought up to (see `db:upgrade`) */
export const ModuleVersionsTable = pgTable('module_versions', {
	module: varchar('module', { length: 100 }).primaryKey(),
	version: integer('version').notNull(),
	updated_at: timestamp('updated_at', { mode: 'string' }).defaultNow().notNull(),
});
