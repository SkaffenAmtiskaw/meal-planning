import type { useGridTabStop } from '../_hooks/useGridTabStop';

interface Options {
	dayIndex: number;
	// The item the key was pressed on.
	itemId: string;
	tabStop: Pick<ReturnType<typeof useGridTabStop>, 'moveTo' | 'drawnItemIds'>;
}

/**
 * Handles a key pressed on one of the items inside a day, such as a meal card:
 * up and down move between the items the day draws, and Esc goes back to the
 * day. Every other key is the item's own, so a button still acts on Enter and
 * Space.
 */
export function handleDayItemKey(
	e: React.KeyboardEvent<HTMLElement>,
	{ dayIndex, itemId, tabStop }: Options,
): void {
	if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
		e.preventDefault();
		const drawn = tabStop.drawnItemIds(dayIndex);
		const step = e.key === 'ArrowDown' ? 1 : -1;
		const next = drawn[drawn.indexOf(itemId) + step];
		if (next) {
			tabStop.moveTo({ dayIndex, itemId: next }, { focus: true });
		}
	} else if (e.key === 'Escape') {
		e.preventDefault();
		tabStop.moveTo({ dayIndex }, { focus: true });
	}
}
