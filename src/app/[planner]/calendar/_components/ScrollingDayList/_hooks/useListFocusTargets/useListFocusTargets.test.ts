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

// A list with one day holding one meal card with its Edit and ⋯ buttons, and a button outside the list.
const drawList = () => {
	document.body.innerHTML = `
		<div data-testid="region">
			<ul>
				<li data-day="2026-11-24" tabindex="-1">
					<div data-meal-card="meal-1" tabindex="-1">
						<button data-edit-meal-button="meal-1">Edit</button>
						<button data-more-meal-button="meal-1">More</button>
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
		['card', '[data-meal-card="meal-1"]'],
		['editButton', '[data-edit-meal-button="meal-1"]'],
		['moreButton', '[data-more-meal-button="meal-1"]'],
	] as const)("focuses the meal's %s drawn in the list and reports it found it", (kind, selector) => {
		renderHook(() => useListFocusTargets(drawList()));

		expect(registered().focusMealTarget(kind, 'meal-1')).toBe(true);
		expect(document.activeElement).toBe(document.querySelector(selector));
	});

	it.each([
		['card', 'meal-missing'],
		['editButton', 'meal-outside'],
	] as const)("reports it found no %s when the meal's isn't drawn in the list", (kind, mealId) => {
		renderHook(() => useListFocusTargets(drawList()));

		expect(registered().focusMealTarget(kind, mealId)).toBe(false);
		expect(document.activeElement).toBe(document.body);
	});

	it('focuses a day drawn in the list and reports it found it', () => {
		renderHook(() => useListFocusTargets(drawList()));

		expect(registered().focusDay('2026-11-24')).toBe(true);
		expect(document.activeElement).toBe(
			document.querySelector('[data-day="2026-11-24"]'),
		);
	});

	it("reports it found no day that isn't drawn in the list", () => {
		renderHook(() => useListFocusTargets(drawList()));

		expect(registered().focusDay('2026-11-25')).toBe(false);
		expect(document.activeElement).toBe(document.body);
	});

	it('finds nothing before the list is drawn', () => {
		renderHook(() => useListFocusTargets({ current: null }));

		expect(registered().focusDay('2026-11-24')).toBe(false);
	});
});
