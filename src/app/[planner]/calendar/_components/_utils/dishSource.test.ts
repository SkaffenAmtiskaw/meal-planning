import { describe, expect, it } from 'vitest';

import { dishSource } from './dishSource';

import type { ResolvedDish } from '../../_utils/types';

const dish = (source: ResolvedDish['source']): ResolvedDish => ({
	_id: 'dish-1',
	name: 'Pasta',
	source,
});

describe('dishSource', () => {
	it("links a saved recipe to the planner's recipe page", () => {
		expect(dishSource(dish({ _id: 'recipe-1' }), 'planner-1')).toEqual({
			kind: 'saved',
			text: 'Saved recipe',
			link: { href: '/planner-1/recipes/recipe-1', external: false },
		});
	});

	it('links a saved bookmark to its page, in a new tab', () => {
		expect(
			dishSource(
				dish({ _id: 'bookmark-1', url: 'https://example.com/pasta' }),
				'planner-1',
			),
		).toEqual({
			kind: 'saved',
			text: 'Saved recipe',
			link: { href: 'https://example.com/pasta', external: true },
		});
	});

	it('links a typed web link and shows its address without the protocol', () => {
		expect(
			dishSource(
				dish({ url: 'https://www.seriouseats.com/pico-de-gallo' }),
				'planner-1',
			),
		).toEqual({
			kind: 'reference',
			text: 'www.seriouseats.com/pico-de-gallo',
			link: {
				href: 'https://www.seriouseats.com/pico-de-gallo',
				external: true,
			},
		});
	});

	it("shows a cookbook reference's text, with no link", () => {
		expect(
			dishSource(dish({ ref: 'Joy of Cooking p. 412' }), 'planner-1'),
		).toEqual({ kind: 'reference', text: 'Joy of Cooking p. 412' });
	});

	it('counts a saved item that has since been deleted as no source', () => {
		expect(dishSource(dish('saved-1'), 'planner-1')).toEqual({ kind: 'none' });
	});

	it('counts a dish with no source as no source', () => {
		expect(dishSource(dish(undefined), 'planner-1')).toEqual({ kind: 'none' });
	});
});
