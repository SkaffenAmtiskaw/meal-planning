import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useContext } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import { CalendarFocusProvider } from './CalendarFocusProvider';
import type {
	CalendarFocusValue,
	CalendarFocusView,
	MealFocusTargetKind,
} from './types';

const request = (target: MealFocusTargetKind = 'card') => ({
	target,
	mealId: 'dinner',
	date: '2026-09-25',
	fallbackDate: '2026-09-24',
});

const makeView = (
	found: { card?: boolean; editButton?: boolean; days?: string[] } = {},
) => ({
	focusMealCard: vi.fn((_mealId: string) => found.card ?? false),
	focusEditButton: vi.fn((_mealId: string) => found.editButton ?? false),
	focusDay: vi.fn((date: string) => found.days?.includes(date) ?? false),
});

const renderProvider = () => {
	let value: CalendarFocusValue | null = null;
	function Reader() {
		value = useContext(CalendarFocusContext);
		return null;
	}
	render(
		<CalendarFocusProvider>
			<Reader />
		</CalendarFocusProvider>,
	);
	if (!value) throw new Error('The provider gave no value.');
	return value as CalendarFocusValue;
};

const focus = (
	value: CalendarFocusValue,
	target: MealFocusTargetKind = 'card',
) =>
	act(() => {
		value.focusMeal(request(target));
	});

describe('CalendarFocusProvider', () => {
	it("focuses the meal's card when the view draws it", () => {
		const value = renderProvider();
		const view = makeView({ card: true });
		value.register(view);

		focus(value);

		expect(view.focusMealCard).toHaveBeenCalledWith('dinner');
		expect(view.focusEditButton).not.toHaveBeenCalled();
		expect(view.focusDay).not.toHaveBeenCalled();
	});

	it("focuses the meal's Edit button when that's the target", () => {
		const value = renderProvider();
		const view = makeView({ card: true, editButton: true });
		value.register(view);

		focus(value, 'editButton');

		expect(view.focusEditButton).toHaveBeenCalledWith('dinner');
		expect(view.focusMealCard).not.toHaveBeenCalled();
		expect(view.focusDay).not.toHaveBeenCalled();
	});

	it("focuses the meal's day when its target isn't drawn", () => {
		const value = renderProvider();
		const view = makeView({ days: ['2026-09-25', '2026-09-24'] });
		value.register(view);

		focus(value);

		expect(view.focusDay).toHaveBeenCalledTimes(1);
		expect(view.focusDay).toHaveBeenCalledWith('2026-09-25');
	});

	it("falls back to the meal's day when its Edit button isn't drawn", () => {
		const value = renderProvider();
		const view = makeView({ card: true, days: ['2026-09-25'] });
		value.register(view);

		focus(value, 'editButton');

		expect(view.focusDay).toHaveBeenCalledWith('2026-09-25');
	});

	it("focuses the fallback day when the meal's day isn't on screen", () => {
		const value = renderProvider();
		const view = makeView({ days: ['2026-09-24'] });
		value.register(view);

		focus(value);

		expect(view.focusDay).toHaveBeenLastCalledWith('2026-09-24');
	});

	it('does nothing while no view is on screen', () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view)();

		focus(value);

		expect(view.focusMealCard).not.toHaveBeenCalled();
	});

	it('keeps a view that replaced the one whose registration is removed', () => {
		const value = renderProvider();
		const removeOld = value.register(makeView());
		const view: CalendarFocusView = makeView({ card: true });
		value.register(view);

		removeOld();
		focus(value);

		expect(view.focusMealCard).toHaveBeenCalledWith('dinner');
	});

	it('sends focus once for each request', () => {
		const value = renderProvider();
		const view = makeView({ card: true });
		value.register(view);

		focus(value);
		focus(value);

		expect(view.focusMealCard).toHaveBeenCalledTimes(2);
	});
});
