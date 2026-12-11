import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sql } from 'drizzle-orm';
import { MODULE_UPGRADES } from '@/modules/_generated/upgrades';
import { db } from '@/server/databases/client';
import { runUpgrades } from '@/server/databases/upgrade';
import type { TModuleUpgrade, TModuleUpgrades } from '@/types/module';
import './helpers';

const ran: number[] = [];
const step =
	(version: number): TModuleUpgrade =>
	async () =>
		ran.push(version);
const sample = (version: number, upgrades: TModuleUpgrades['upgrades']) => [{ module: 'sample', version, upgrades }];
const upgrade = async (modules: TModuleUpgrades[]) => {
	ran.length = 0;
	const [{ from, to }] = await runUpgrades(modules);

	return { from, to, ran: [...ran] };
};

test('the installed modules upgrade from nothing, then have nothing to do', async () => {
	const first = await runUpgrades();
	assert.deepEqual(
		first.map(({ module, to }) => [module, to]),
		MODULE_UPGRADES.map(({ module, version }) => [module, version]),
	);
	assert.ok((await runUpgrades()).every(({ from, to }) => from === to));
});

test('scripts run in order, once each', async () => {
	const modules = sample(4, { 4: step(4), 2: step(2) });
	assert.deepEqual(await upgrade(modules), { from: 1, to: 4, ran: [2, 4] });
	assert.deepEqual(await upgrade(modules), { from: 4, to: 4, ran: [] });
	assert.deepEqual(await upgrade(sample(5, { 2: step(2), 5: step(5) })), { from: 4, to: 5, ran: [5] });
});

test('a failing script changes nothing and runs again', async () => {
	await db.execute(sql`CREATE TABLE upgrade_probe (value integer)`);
	const insert: TModuleUpgrade = (tx) => tx.execute(sql`INSERT INTO upgrade_probe VALUES (1)`);
	const broken: TModuleUpgrade = async (tx) => {
		await insert(tx);
		throw new Error('broken');
	};
	const rows = async () => (await db.execute(sql`SELECT * FROM upgrade_probe`)).length;

	await assert.rejects(runUpgrades(sample(7, { 6: insert, 7: broken })), /broken/);
	assert.equal(await rows(), 1);
	assert.deepEqual(await upgrade(sample(7, { 6: insert, 7: step(7) })), { from: 6, to: 7, ran: [7] });
	assert.equal(await rows(), 1);
});

test('older code leaves a newer record alone', async () => {
	assert.deepEqual(await upgrade(sample(3, { 2: step(2) })), { from: 7, to: 7, ran: [] });
});
