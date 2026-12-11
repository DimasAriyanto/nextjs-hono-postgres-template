import assert from 'node:assert/strict';
import { test } from 'node:test';
import { call, createUser, fails, ok } from '../../../../tests/helpers';

test('create, search, update and delete', async () => {
	const created = await ok('POST', '/__kebabs__', { name: ' Alpha ', description: '' });
	assert.deepEqual([created.name, created.description, created.is_active], ['Alpha', null, true]);
	await fails('POST', '/__kebabs__', { name: '' }, 400, /required/i);

	assert.equal((await ok('GET', '/__kebabs__?search=alph')).length, 1);
	assert.equal((await ok('PUT', `/__kebabs__/${created.id}`, { is_active: false })).is_active, false);

	await ok('DELETE', `/__kebabs__/${created.id}`);
	assert.equal((await call('GET', `/__kebabs__/${created.id}`)).status, 404);
});

test('permissions', async () => {
	const viewer = await createUser('__kebab__-viewer', ['menu.__kebab__.view']);
	assert.equal((await call('GET', '/__kebabs__', undefined, viewer)).status, 200);
	assert.equal((await call('POST', '/__kebabs__', { name: 'X' }, viewer)).status, 403);
});
