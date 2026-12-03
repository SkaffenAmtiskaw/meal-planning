import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
	type CalendarFocusView,
	useRegisterCalendarFocus,
} from '#calendar/_hooks/useCalendarFocus';

import { useListFocusTargets } from './useListFocusTargets';

vi.mock(
	'#calendar/_hooks/useCalendarFocus',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarFocus'),
);

const registered = (): CalendarFocusView => {
	const view = vi.mocked(useRegisterCalendarFocus).mock.lastCall?.[0];
	if (!view) throw new Error('No view was registered.');
	return view;
};

// A list with one day holding one meal card and its Edit button, and a button outside the list.
const drawList = () => {
	document.body.innerHTML = `
		<div data-testid="region">
			<ul>
				<li data-day="2026-11-24" tabindex="-1">
					<div data-meal-card="meal-1" tabindex="-1">
						<button data-edit-meal-button="meal-1">Edit</button>
					</div>
				</li>
			</ul>
		</div>
		<button data-edit-meal-button="meal-outside">Edit</button>
	`;
	return { current: document.querySelector<HTMLDivElement>('div') };
};

describe('useListFocusTargets', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it.each([
		['focusMealCard', 'meal-1', '[data-meal-card="meal-1"]'],
		['focusEditButton', 'meal-1', '[data-edit-meal-button="meal-1"]'],
		['focusDay', '2026-11-24', '[data-day="2026-11-24"]'],
	] as const)('%s focuses the target drawn in the list and reports it found it', (method, key, selector) => {
		renderHook(() => useListFocusTargets(drawList()));

		expect(registered()[method](key)).toBe(true);
		expect(document.activeElement).toBe(document.querySelector(selector));
	});

	it.each([
		['focusMealCard', 'meal-missing'],
		['focusEditButton', 'meal-outside'],
		['focusDay', '2026-11-25'],
	] as const)("%s reports it found nothing when the target isn't drawn in the list", (method, key) => {
		renderHook(() => useListFocusTargets(drawList()));

		expect(registered()[method](key)).toBe(false);
		expect(document.activeElement).toBe(document.body);
	});

	it('finds nothing before the list is drawn', () => {
		renderHook(() => useListFocusTargets({ current: null }));

		expect(registered().focusDay('2026-11-24')).toBe(false);
	});
});
