/**
 * Bring the data of the installed modules up to their current versions. Run after `db:migrate`,
 * on every deployment: it does nothing when there is nothing to upgrade.
 */
import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

async function main() {
	// Imported after the environment is loaded
	const { runUpgrades } = await import('@/server/databases/upgrade');
	const { poolEnd } = await import('@/server/databases/client');

	try {
		for (const { module, from, to } of await runUpgrades()) {
			if (to > from) console.info(`  ${module}: version ${from} -> ${to}`);
			else console.info(`  ${module}: version ${to}`);
		}
		console.info('Modules are up to date');
	} finally {
		await poolEnd();
	}
}

main().catch((error) => {
	console.error('Upgrade failed:', error);
	process.exitCode = 1;
});
