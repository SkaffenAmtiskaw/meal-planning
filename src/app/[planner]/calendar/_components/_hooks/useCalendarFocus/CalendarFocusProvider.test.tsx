import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useContext } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import { CalendarFocusProvider } from './CalendarFocusProvider';
import type { CalendarFocusValue, CalendarFocusView } from './types';

const request = {
	target: 'card' as const,
	mealId: 'dinner',
	date: '2026-09-25',
	fallbackDate: '2026-09-24',
};

const makeView = (): CalendarFocusView => ({ focusMeal: vi.fn() });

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
	});

	it('does nothing while no view is on screen', () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view)();

		focus(value);

		expect(view.focusMeal).not.toHaveBeenCalled();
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

	it('hands over each request once', () => {
		const value = renderProvider();
		const view = makeView();
		value.register(view);

		focus(value);
		focus(value);

		expect(view.focusMeal).toHaveBeenCalledTimes(2);
	});
});
