/**
 * Fill the installed modules with demo data, for trying the app out. Run after `db:migrate`
 * and `db:seed`. A module that already has data is left alone.
 *
 * Refuses to touch a managed database unless `--allow-remote` is passed.
 */
import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

async function main() {
	const provider = process.env.DB_PROVIDER || 'local';

	if (provider !== 'local' && !process.argv.includes('--allow-remote')) {
		console.error(`DB_PROVIDER is "${provider}". Demo data does not belong in a real database.`);
		console.error('If this is a database you only use for trying things out, run:\n  npm run db:seed:demo -- --allow-remote');
		process.exitCode = 1;
		return;
	}

	// Imported after the environment is loaded. The routes make modules register their add-ons
	await import('@/modules/_generated/routes');
	const { MODULE_SEEDS } = await import('@/modules/_generated/seeds');
	const { poolEnd } = await import('@/server/databases/client');

	console.info(`Adding demo data (${provider} database)`);
	try {
		for (const seed of MODULE_SEEDS) {
			console.info(`  ${seed.module}: ${await seed.run()}`);
		}
	} finally {
		await poolEnd();
	}
}

main().catch((error) => {
	console.error('Failed to add demo data:', error);
	process.exitCode = 1;
});
