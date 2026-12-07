import assert from 'node:assert/strict';
import { test } from 'node:test';
import { call, createUser, fails, ok } from '../../../../tests/helpers';

test('categories have unique names and products survive their removal', async () => {
	const category = await ok('POST', '/product-categories', { name: 'Kamar' });
	await fails('POST', '/product-categories', { name: 'kamar' }, 400, /already exists/);

	const product = await ok('POST', '/products', { type: 'service', name: 'Deluxe', price: 350000.5, sku: 'RM-1', category_id: category.id });
	assert.equal(product.price, 350000.5);
	await ok('DELETE', `/product-categories/${category.id}`);
	assert.equal((await ok('GET', `/products/${product.id}`)).category_id, null);
});

test('price and SKU are validated', async () => {
	await fails('POST', '/products', { type: 'service', name: 'X', price: -1 }, 400, /negative/);
	await ok('POST', '/products', { type: 'product', name: 'A', price: 1, sku: 'SKU-1' });
	await fails('POST', '/products', { type: 'product', name: 'B', price: 1, sku: 'SKU-1' }, 400, /SKU/i);
	assert.equal((await ok('GET', '/products?search=sku-1')).length, 1);
});

test('permissions', async () => {
	const viewer = await createUser('product-viewer', ['menu.product.view']);
	assert.equal((await call('GET', '/products', undefined, viewer)).status, 200);
	assert.equal((await call('POST', '/products', { type: 'service', name: 'X', price: 1 }, viewer)).status, 403);
});
