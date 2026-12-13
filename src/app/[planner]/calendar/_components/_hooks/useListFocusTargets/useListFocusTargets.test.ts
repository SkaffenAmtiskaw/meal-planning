import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
	type CalendarFocusView,
	type MealFocusTargetKind,
	useRegisterCalendarFocus,
} from '#calendar/_components/_hooks/useCalendarFocus';

import { useListFocusTargets } from './useListFocusTargets';

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

const registered = (): CalendarFocusView => {
	const view = vi.mocked(useRegisterCalendarFocus).mock.lastCall?.[0];
	if (!view) throw new Error('No view was registered.');
	return view;
};

const request = (
	mealId: string,
	target: MealFocusTargetKind = 'card',
	date = '2026-11-24',
) => ({ target, mealId, date, fallbackDate: '2026-11-23' });

// A list with two days, one holding a meal card with its Edit and ⋯ buttons, and a button outside the list.
const drawList = () => {
	document.body.innerHTML = `
		<div data-testid="region">
			<ul>
				<li data-day="2026-11-23" tabindex="-1"></li>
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
	] as const)("focuses the meal's %s drawn in the list", (kind, selector) => {
		renderHook(() => useListFocusTargets(drawList()));

		registered().focusMeal(request('meal-1', kind));

		expect(document.activeElement).toBe(document.querySelector(selector));
	});

	it("focuses the meal's day when the meal isn't drawn in the list", () => {
		renderHook(() => useListFocusTargets(drawList()));

		registered().focusMeal(request('meal-missing'));

		expect(document.activeElement).toBe(
			document.querySelector('[data-day="2026-11-24"]'),
		);
	});

	it('looks for the meal only inside the list', () => {
		renderHook(() => useListFocusTargets(drawList()));

		registered().focusMeal(request('meal-outside', 'editButton'));

		expect(document.activeElement).toBe(
			document.querySelector('[data-day="2026-11-24"]'),
		);
	});

	it("focuses the fallback day when the meal's day isn't drawn", () => {
		renderHook(() => useListFocusTargets(drawList()));

		registered().focusMeal(request('meal-missing', 'card', '2026-11-25'));

		expect(document.activeElement).toBe(
			document.querySelector('[data-day="2026-11-23"]'),
		);
	});

	it('focuses nothing before the list is drawn', () => {
		drawList();
		renderHook(() => useListFocusTargets({ current: null }));

		registered().focusMeal(request('meal-1'));

		expect(document.activeElement).toBe(document.body);
	});
});
