/**
 * Insert any permission key from `MENU_PERMISSIONS` that is missing in the database.
 * Run after adding a module to an existing database. Safe to run repeatedly; never deletes.
 */
import { loadEnvConfig } from '@next/env';
import { MENU_PERMISSIONS } from '@/constants/permissions';
import { db, poolEnd } from '@/server/databases/client';
import { PermissionsTable } from '@/server/databases/schemas';

loadEnvConfig(process.cwd());

async function main() {
	const inserted = await db
		.insert(PermissionsTable)
		.values(MENU_PERMISSIONS.map((permission) => ({ name: permission.key })))
		.onConflictDoNothing()
		.returning({ name: PermissionsTable.name });

	console.info(inserted.length ? `Added permissions: ${inserted.map((p) => p.name).join(', ')}` : 'Permissions already up to date');
}

main()
	.catch((error) => {
		console.error('Failed to sync permissions:', error);
		process.exitCode = 1;
	})
	.finally(() => poolEnd());
