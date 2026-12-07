/**
 * Test runner: `npm test`, or `npm test -- rental` to run only matching files.
 *
 * Starts a throwaway Postgres of its own, so tests can never reach the database in `.env`.
 * Each test file gets a fresh copy of a migrated and seeded database. Needs the Postgres
 * server programs (`initdb`, `pg_ctl`) installed; set `PG_BIN` if they are not found.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import postgres from 'postgres';

const ROOT = path.resolve(__dirname, '..');
const TEMPLATE = 'app_template';

function findPostgres(): string {
	const candidates = [process.env.PG_BIN];
	try {
		candidates.push(execFileSync('pg_config', ['--bindir'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim());
	} catch {
		// Not on the PATH
	}
	const debian = '/usr/lib/postgresql';
	if (fs.existsSync(debian)) {
		const versions = fs.readdirSync(debian).sort((a, b) => Number(b) - Number(a));
		candidates.push(...versions.map((version) => path.join(debian, version, 'bin')));
	}
	candidates.push('/opt/homebrew/opt/postgresql/bin', '/usr/local/opt/postgresql/bin');

	const found = candidates.find((dir) => dir && fs.existsSync(path.join(dir, 'initdb')));
	if (!found) throw new Error('Postgres server programs not found. Install PostgreSQL or set PG_BIN to its bin folder.');

	return found;
}

const freePort = () =>
	new Promise<number>((resolve) => {
		const server = net.createServer();
		server.listen(0, '127.0.0.1', () => {
			const { port } = server.address() as net.AddressInfo;
			server.close(() => resolve(port));
		});
	});

function testFiles(filter: string[]): string[] {
	const modules = path.join(ROOT, 'src/modules');
	const folders = [
		path.join(ROOT, 'tests'),
		...fs.readdirSync(modules).map((name) => path.join(modules, name, 'tests')),
	].filter((folder) => fs.existsSync(folder));

	return folders
		.flatMap((folder) => fs.readdirSync(folder).map((file) => path.relative(ROOT, path.join(folder, file))))
		.filter((file) => file.endsWith('.test.ts') && (!filter.length || filter.some((word) => file.includes(word))))
		.sort();
}

async function main() {
	const files = testFiles(process.argv.slice(2));
	if (!files.length) throw new Error('No test files match');

	const bin = findPostgres();
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-test-'));
	const data = path.join(dir, 'data');
	const port = await freePort();

	// Every database setting is overridden; values already set win over those in `.env`
	const env = {
		...process.env,
		NODE_ENV: 'test' as const,
		DB_PROVIDER: 'local',
		DB_HOST: '127.0.0.1',
		DB_PORT: String(port),
		DB_DATABASE: TEMPLATE,
		DB_USERNAME: 'tester',
		DB_PASSWORD: 'tester',
		SUPABASE_DB_URL: '',
		NEON_DATABASE_URL: '',
		APP_KEY: 'test-only-app-key-0123456789',
		APP_COOKIE_KEY: 'test-only-cookie-key-0123456789',
		NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
		TEST_DATABASE_PORT: String(port),
	};

	const node = (args: string[], extra: Record<string, string> = {}, quiet = false) =>
		spawnSync(process.execPath, ['--import', 'tsx', ...args], {
			cwd: ROOT,
			env: { ...env, ...extra },
			stdio: quiet ? 'pipe' : 'inherit',
			timeout: 5 * 60 * 1000,
		});

	execFileSync(path.join(bin, 'initdb'), ['-D', data, '-U', 'tester', '-A', 'trust'], { stdio: 'ignore' });
	execFileSync(
		path.join(bin, 'pg_ctl'),
		['-w', '-D', data, '-l', path.join(dir, 'postgres.log'), '-o', `-p ${port} -c listen_addresses=127.0.0.1 -c unix_socket_directories=''`, 'start'],
		{ stdio: 'ignore' },
	);

	const failed: string[] = [];
	try {
		for (const script of ['src/server/databases/migrate.ts', 'src/server/databases/seed.ts']) {
			const result = node([script], {}, true);
			if (result.status !== 0) throw new Error(`${script} failed:\n${result.stdout}\n${result.stderr}`);
		}

		const admin = postgres({ host: '127.0.0.1', port, user: 'tester', database: 'postgres', max: 1, onnotice: () => {} });
		try {
			for (const [index, file] of files.entries()) {
				const database = `app_test_${index}`;
				await admin.unsafe(`CREATE DATABASE ${database} TEMPLATE ${TEMPLATE}`);
				console.log(`\n# ${file}`);
				if (node(['--test', '--test-reporter=spec', file], { DB_DATABASE: database }).status !== 0) failed.push(file);
			}
		} finally {
			await admin.end();
		}
	} finally {
		execFileSync(path.join(bin, 'pg_ctl'), ['-w', '-D', data, '-m', 'immediate', 'stop'], { stdio: 'ignore' });
		fs.rmSync(dir, { recursive: true, force: true });
	}

	console.log(failed.length ? `\nFailed: ${failed.join(', ')}` : `\nAll ${files.length} test files passed`);
	process.exitCode = failed.length ? 1 : 0;
}

main().catch((error) => {
	console.error(error.message ?? error);
	process.exitCode = 1;
});
