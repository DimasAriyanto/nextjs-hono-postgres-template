import assert from 'node:assert/strict';
import { test } from 'node:test';
import { call, createUser, fails, ok } from '../../../../tests/helpers';

test('create, normalise and search', async () => {
	const customer = await ok('POST', '/customers', { name: ' Budi ', email: 'Budi@Mail.test', phone: '', company: 'PT A' });
	assert.equal(customer.name, 'Budi');
	assert.equal(customer.email, 'budi@mail.test');
	assert.equal(customer.phone, null);

	assert.equal((await ok('GET', '/customers?search=pt%20a')).length, 1);
	await fails('POST', '/customers', { name: 'Lain', email: 'budi@mail.test' }, 400, /already/i);
});

test('several customers may have no email', async () => {
	await ok('POST', '/customers', { name: 'Satu', email: '' });
	await ok('POST', '/customers', { name: 'Dua', email: '' });
});

test('update clears a field, delete removes', async () => {
	const customer = await ok('POST', '/customers', { name: 'Hapus', company: 'X' });
	assert.equal((await ok('PUT', `/customers/${customer.id}`, { company: '' })).company, null);
	await ok('DELETE', `/customers/${customer.id}`);
	assert.equal((await call('GET', `/customers/${customer.id}`)).status, 404);
});

test('permissions', async () => {
	const viewer = await createUser('customer-viewer', ['menu.customer.view']);
	assert.equal((await call('GET', '/customers', undefined, viewer)).status, 200);
	assert.equal((await call('POST', '/customers', { name: 'X' }, viewer)).status, 403);
});
