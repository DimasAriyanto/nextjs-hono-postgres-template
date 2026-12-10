/**
 * Run the import of the old content: `npm run content:import -- --dry-run` shows what it would
 * do without writing. Writing to a managed database needs `--allow-remote`.
 */
import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

async function main() {
	const provider = process.env.DB_PROVIDER || 'local';
	const dryRun = process.argv.includes('--dry-run');

	if (!dryRun && provider !== 'local' && !process.argv.includes('--allow-remote')) {
		console.error(`DB_PROVIDER is "${provider}". Check what would happen first:\n  npm run content:import -- --dry-run`);
		console.error('Then write with:\n  npm run content:import -- --allow-remote');
		process.exitCode = 1;
		return;
	}

	// Imported after the environment is loaded
	const { importLegacy } = await import('./import-legacy');
	const { poolEnd } = await import('@/server/databases/client');

	console.info(`${dryRun ? 'Checking' : 'Importing'} old content (${provider} database)`);
	try {
		const report = await importLegacy({ dryRun });
		for (const [title, lines] of [[dryRun ? 'Would create' : 'Created', report.created], ['Skipped', report.skipped], ['Notes', report.notes]] as const) {
			console.info(`\n${title} (${lines.length})`);
			for (const line of lines) console.info(`  - ${line}`);
		}
	} finally {
		await poolEnd();
	}
}

main().catch((error) => {
	console.error('Failed to import old content:', error);
	process.exitCode = 1;
});
