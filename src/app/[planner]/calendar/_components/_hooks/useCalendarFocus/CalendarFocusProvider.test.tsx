import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useContext } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import { CalendarFocusProvider } from './CalendarFocusProvider';
import type { CalendarFocusValue, CalendarFocusView } from './types';

const request = {
	target: 'card' as const,
	mealId: 'dinner',
	date: '2026-09-25',
};

const makeView = (): CalendarFocusView => ({
	focusMeal: vi.fn(),
	focusDay: vi.fn(),
	isDayOnScreen: vi.fn(() => true),
	focusSelectedDay: vi.fn(),
});

const renderProvider = (): CalendarFocusValue => {
	const { result } = renderHook(() => useContext(CalendarFocusContext), {
		wrapper: CalendarFocusProvider,
	});
	if (!result.current) throw new Error('The provider gave no value.');
	return result.current;
};

const focus = (value: CalendarFocusValue) =>
	act(() => {
		value.focusMeal(request);
	});

describe('CalendarFocusProvider', () => {
	it('hands the whole request to the view on screen after the render', () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view);

		focus(value);

		expect(view.focusMeal).toHaveBeenCalledTimes(1);
		expect(view.focusMeal).toHaveBeenCalledWith(request);
		expect(view.focusDay).not.toHaveBeenCalled();
	});

	it("hands a day's date to the view on screen after the render", () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view);

		act(() => {
			value.focusDay('2026-09-25');
			expect(view.focusDay).not.toHaveBeenCalled();
		});

		expect(view.focusDay).toHaveBeenCalledExactlyOnceWith('2026-09-25');
		expect(view.focusMeal).not.toHaveBeenCalled();
	});

	it('asks the view at once whether a day is on screen', () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view);

		expect(value.isDayOnScreen('2026-09-25')).toBe(true);
		expect(view.isDayOnScreen).toHaveBeenCalledWith('2026-09-25');
	});

	it('has the view focus its selected day at once', () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view);

		value.focusSelectedDay();

		expect(view.focusSelectedDay).toHaveBeenCalledOnce();
	});

	it('does nothing, with no day on screen, while no view is on screen', () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view)();

		focus(value);
		value.focusSelectedDay();

		expect(view.focusMeal).not.toHaveBeenCalled();
		expect(view.focusSelectedDay).not.toHaveBeenCalled();
		expect(value.isDayOnScreen('2026-09-25')).toBe(false);
	});

	it('keeps a view that replaced the one whose registration is removed', () => {
		const value = renderProvider();
		const removeOld = value.register(makeView());
		const view = makeView();
		value.register(view);

		removeOld();
		focus(value);

		expect(view.focusMeal).toHaveBeenCalledWith(request);
	});

	it('runs every step queued in one update, in the order they were queued', () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view);
		const step = vi.fn();

		act(() => {
			value.focusMeal(request);
			value.afterRedraw(step);
		});

		expect(step).toHaveBeenCalledExactlyOnceWith(view);
		expect(view.focusMeal).toHaveBeenCalledExactlyOnceWith(request);
		expect(view.focusMeal).toHaveBeenCalledBefore(step);
	});

	it('hands over each request once', () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view);

		focus(value);
		focus(value);

		expect(view.focusMeal).toHaveBeenCalledTimes(2);
	});
});
