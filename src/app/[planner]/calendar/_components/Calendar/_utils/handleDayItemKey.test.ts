import { describe, expect, it, vi } from 'vitest';

import { handleDayItemKey } from './handleDayItemKey';

// Presses a key on one of the items 'a', 'b' and 'c' that the day at index 3 draws.
function press(key: string, itemId: string) {
	const preventDefault = vi.fn();
	const moveTo = vi.fn();
	handleDayItemKey(
		{ key, preventDefault } as unknown as React.KeyboardEvent<HTMLElement>,
		{
			dayIndex: 3,
			itemId,
			tabStop: { moveTo, drawnItemIds: () => ['a', 'b', 'c'] },
		},
	);
	return { moveTo, preventDefault };
}

describe('handleDayItemKey', () => {
	it.each([
		['ArrowDown', 'b', 'c'],
		['ArrowUp', 'b', 'a'],
	])('moves focus on %s from item %s to item %s', (key, from, to) => {
		const { moveTo, preventDefault } = press(key, from);

		expect(moveTo).toHaveBeenCalledExactlyOnceWith(
			{ dayIndex: 3, itemId: to },
			{ focus: true },
		);
		expect(preventDefault).toHaveBeenCalled();
	});

	it.each([
		['ArrowDown', 'c'],
		['ArrowUp', 'a'],
	])('stays put on %s at the end item %s, without scrolling the page', (key, from) => {
		const { moveTo, preventDefault } = press(key, from);

		expect(moveTo).not.toHaveBeenCalled();
		expect(preventDefault).toHaveBeenCalled();
	});

	it('goes back to the day on Escape', () => {
		const { moveTo, preventDefault } = press('Escape', 'b');

		expect(moveTo).toHaveBeenCalledExactlyOnceWith(
			{ dayIndex: 3 },
			{ focus: true },
		);
		expect(preventDefault).toHaveBeenCalled();
	});

	it.each(['Enter', ' '])("leaves '%s' to the item", (key) => {
		const { moveTo, preventDefault } = press(key, 'b');

		expect(moveTo).not.toHaveBeenCalled();
		expect(preventDefault).not.toHaveBeenCalled();
	});
});
