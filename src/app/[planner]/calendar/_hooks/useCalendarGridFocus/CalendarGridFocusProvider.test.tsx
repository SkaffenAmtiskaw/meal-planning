import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useContext } from 'react';

import { CalendarGridFocusContext } from './CalendarGridFocusContext';
import { CalendarGridFocusProvider } from './CalendarGridFocusProvider';
import type { CalendarGridFocusValue, GridFocus } from './types';

const target = {
	mealId: 'dinner',
	date: '2026-09-25',
	fallbackDate: '2026-09-24',
};

const makeGrid = (found: { meal?: boolean; days?: string[] } = {}) => ({
	focusMeal: vi.fn((_mealId: string) => found.meal ?? false),
	focusDay: vi.fn((date: string) => found.days?.includes(date) ?? false),
});

const renderProvider = () => {
	let value: CalendarGridFocusValue | null = null;
	function Reader() {
		value = useContext(CalendarGridFocusContext);
		return null;
	}
	render(
		<CalendarGridFocusProvider>
			<Reader />
		</CalendarGridFocusProvider>,
	);
	if (!value) throw new Error('The provider gave no value.');
	return value as CalendarGridFocusValue;
};

const focus = (value: CalendarGridFocusValue) =>
	act(() => {
		value.focusMeal(target);
	});

describe('CalendarGridFocusProvider', () => {
	it("focuses the meal's card when the grid draws it", () => {
		const value = renderProvider();
		const grid = makeGrid({ meal: true });
		value.register(grid);

		focus(value);

		expect(grid.focusMeal).toHaveBeenCalledWith('dinner');
		expect(grid.focusDay).not.toHaveBeenCalled();
	});

	it("focuses the meal's day when its card isn't drawn", () => {
		const value = renderProvider();
		const grid = makeGrid({ days: ['2026-09-25', '2026-09-24'] });
		value.register(grid);

		focus(value);

		expect(grid.focusDay).toHaveBeenCalledTimes(1);
		expect(grid.focusDay).toHaveBeenCalledWith('2026-09-25');
	});

	it("focuses the fallback day when the meal's day isn't on screen", () => {
		const value = renderProvider();
		const grid = makeGrid({ days: ['2026-09-24'] });
		value.register(grid);

		focus(value);

		expect(grid.focusDay).toHaveBeenLastCalledWith('2026-09-24');
	});

	it('does nothing while no grid is on screen', () => {
		const value = renderProvider();
		const grid = makeGrid();
		value.register(grid)();

		focus(value);

		expect(grid.focusMeal).not.toHaveBeenCalled();
	});

	it('keeps a grid that replaced the one whose registration is removed', () => {
		const value = renderProvider();
		const removeOld = value.register(makeGrid());
		const grid: GridFocus = makeGrid({ meal: true });
		value.register(grid);

		removeOld();
		focus(value);

		expect(grid.focusMeal).toHaveBeenCalledWith('dinner');
	});

	it('sends focus once for each request', () => {
		const value = renderProvider();
		const grid = makeGrid({ meal: true });
		value.register(grid);

		focus(value);
		focus(value);

		expect(grid.focusMeal).toHaveBeenCalledTimes(2);
	});
});
