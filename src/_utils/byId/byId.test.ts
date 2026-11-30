import { describe, expect, it } from 'vitest';

import { byId } from './byId';

describe('byId', () => {
	describe('items with an _id', () => {
		const items = [{ _id: 'a' }, { _id: 'b' }];

		it('matches the item with the id', () => {
			expect(items.find(byId('b'))).toBe(items[1]);
		});

		it('matches nothing when no item has the id', () => {
			expect(items.some(byId('c'))).toBe(false);
		});
	});

	describe('items with an id', () => {
		const items = [{ id: 'a' }, { id: 'b' }];

		it('matches the item with the id', () => {
			expect(items.find(byId('b'))).toBe(items[1]);
		});

		it('matches nothing when no item has the id', () => {
			expect(items.some(byId('c'))).toBe(false);
		});
	});
});
