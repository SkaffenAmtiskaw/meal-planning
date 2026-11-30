import { beforeEach, describe, expect, test, vi } from 'vitest';

import type { SavedItem } from '@/_actions/library/types';
import { isSavedItemId } from '@/_models/calendar';
import type { DishInterface } from '@/_models/types';

import { resolveDishSource } from './resolveDishSource';

vi.mock('@/_models/calendar', () => ({
	isSavedItemId: vi.fn(() => false),
}));

describe('resolveDishSource', () => {
	const makeMap = (items: SavedItem[]) =>
		new Map(items.map((item) => [item._id, item]));

	describe("a saved item's id", () => {
		beforeEach(() => {
			vi.mocked(isSavedItemId).mockReturnValue(true);
		});

		test("resolves a bookmark's id to a saved source with its url", () => {
			const dish: DishInterface = {
				_id: 'dish-1',
				name: 'Pasta',
				source: 'saved-1',
			};
			const savedMap = makeMap([
				{
					_id: 'saved-1',
					name: 'My Bookmark',
					kind: 'bookmark',
					url: 'https://example.com',
					tags: [],
				},
			]);
			expect(resolveDishSource(dish, savedMap)).toEqual({
				_id: 'dish-1',
				name: 'Pasta',
				source: { saved: { _id: 'saved-1', url: 'https://example.com' } },
			});
		});

		test("resolves a recipe's id to a saved source", () => {
			const dish: DishInterface = {
				_id: 'dish-1',
				name: 'Pasta',
				source: 'saved-1',
			};
			const savedMap = makeMap([
				{ _id: 'saved-1', name: 'My Recipe', kind: 'recipe', tags: [] },
			]);
			expect(resolveDishSource(dish, savedMap)).toEqual({
				_id: 'dish-1',
				name: 'Pasta',
				source: { saved: { _id: 'saved-1' } },
			});
		});

		test('drops the source of a saved item that has since been deleted', () => {
			const dish: DishInterface = {
				_id: 'dish-1',
				name: 'Pasta',
				source: 'unknown-id',
			};
			const savedMap = makeMap([
				{ _id: 'saved-99', name: 'Other', kind: 'recipe', tags: [] },
			]);
			expect(resolveDishSource(dish, savedMap)).toEqual({
				_id: 'dish-1',
				name: 'Pasta',
			});
		});
	});

	test('keeps a typed source as it is', () => {
		vi.mocked(isSavedItemId).mockReturnValue(false);
		const dish: DishInterface = {
			_id: 'dish-1',
			name: 'Pasta',
			source: { url: 'https://example.com' },
		};
		const savedMap = makeMap([]);
		expect(resolveDishSource(dish, savedMap)).toEqual(dish);
	});
});
