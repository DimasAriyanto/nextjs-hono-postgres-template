import { eq, sql } from 'drizzle-orm';
import { MODULE_UPGRADES } from '@/modules/_generated/upgrades';
import type { TModuleUpgrades } from '@/types/module';
import { db } from './client';
import { ModuleVersionsTable } from './schemas/module-versions.schema';

export type TUpgradeResult = { module: string; from: number; to: number };

/**
 * Runs the upgrade scripts this database has not had yet, module by module in dependency order.
 * Each script and the new version number are saved together, so a failing script changes nothing
 * and runs again next time. A module without a record counts as version 1.
 */
export async function runUpgrades(modules: TModuleUpgrades[] = MODULE_UPGRADES) {
	const results: TUpgradeResult[] = [];

	for (const { module, version, upgrades } of modules) {
		let from: number | undefined;
		let to = 1;

		for (let done = false; !done; ) {
			done = await db.transaction(async (tx) => {
				// Two deployments upgrading at once take turns
				await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('module_versions'))`);

				const [record] = await tx.select().from(ModuleVersionsTable).where(eq(ModuleVersionsTable.module, module));
				const installed = record?.version ?? 1;
				from ??= installed;
				to = installed;
				// The code is older than the data: leave the record alone
				if (installed > version) return true;

				const next = Object.keys(upgrades)
					.map(Number)
					.filter((step) => step > installed && step <= version)
					.sort((a, b) => a - b)[0];
				await upgrades[next]?.(tx);

				to = next ?? version;
				await tx
					.insert(ModuleVersionsTable)
					.values({ module, version: to })
					.onConflictDoUpdate({ target: ModuleVersionsTable.module, set: { version: to, updated_at: new Date().toISOString() } });

				return to === version;
			});
		}

		results.push({ module, from: from!, to });
	}

	return results;
}
