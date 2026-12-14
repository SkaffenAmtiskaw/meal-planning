import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import {
	type CalendarFocusView,
	type MealFocusTargetKind,
	useRegisterCalendarFocus,
} from '#calendar/_components/_hooks/useCalendarFocus';
import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';

import { useFollowMealFocus } from './useFollowMealFocus';

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

vi.mock(
	'#calendar/_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

const ZONE = 'America/Denver';
const isLoaded = vi.fn((_day: DateTime) => true);
const restartAround = vi.fn((_day: DateTime, _onArrive: () => void) => {});
const scrollToDay = vi.fn();

const registered = (): CalendarFocusView => {
	const view = vi.mocked(useRegisterCalendarFocus).mock.lastCall?.[0];
	if (!view) throw new Error('No view was registered.');
	return view;
};

const request = (
	mealId: string,
	target: MealFocusTargetKind = 'card',
	date = '2027-06-03',
) => ({ target, mealId, date, fallbackDate: '2026-12-08' });

// A list with the meal's old day and its new day, holding its card with the card's Edit and ⋯ buttons.
const drawList = () => {
	document.body.innerHTML = `
		<div>
			<ul>
				<li data-day="2026-12-08" tabindex="-1"></li>
				<li data-day="2027-06-03" tabindex="-1">
					<div data-meal-card="meal-1" tabindex="-1">
						<button data-edit-meal-button="meal-1">Edit</button>
						<button data-more-meal-button="meal-1">More</button>
					</div>
				</li>
			</ul>
		</div>
	`;
	return { current: document.querySelector<HTMLDivElement>('div') };
};

const renderFollow = (regionRef = drawList()) =>
	renderHook(() =>
		useFollowMealFocus(regionRef, { isLoaded, restartAround }, scrollToDay),
	);

// Runs the step the latest restart carries, as the range does once the restarted days are drawn.
const arrive = () => {
	restartAround.mock.lastCall?.[1]();
};

describe('useFollowMealFocus', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarContext).mockReturnValue({
			selectedDate: DateTime.local(2026, 12, 6, { zone: ZONE }),
		} as Partial<CalendarContextValue> as CalendarContextValue);
	});

	describe('on a day the list draws', () => {
		it.each([
			['card', '[data-meal-card="meal-1"]'],
			['editButton', '[data-edit-meal-button="meal-1"]'],
			['moreButton', '[data-more-meal-button="meal-1"]'],
		] as const)("focuses the meal's %s, however far from the top, without restarting", (kind, selector) => {
			renderFollow();

			registered().focusMeal(request('meal-1', kind));

			expect(document.activeElement).toBe(document.querySelector(selector));
			expect(restartAround).not.toHaveBeenCalled();
			expect(scrollToDay).not.toHaveBeenCalled();
		});

		it("asks about the request's day in the calendar's time zone", () => {
			renderFollow();

			registered().focusMeal(request('meal-1'));

			const day = isLoaded.mock.lastCall?.[0];
			expect(day?.toISODate()).toBe('2027-06-03');
			expect(day?.zoneName).toBe(ZONE);
		});

		it("focuses the meal's day when the meal isn't there", () => {
			renderFollow();

			registered().focusMeal(request('meal-missing'));

			expect(document.activeElement).toBe(
				document.querySelector('[data-day="2027-06-03"]'),
			);
		});
	});

	describe("on a day the list doesn't draw", () => {
		beforeEach(() => {
			isLoaded.mockReturnValue(false);
		});

		it('restarts the list around the day, and waits for its days to be drawn', () => {
			renderFollow();

			registered().focusMeal(request('meal-1'));

			const day = restartAround.mock.lastCall?.[0];
			expect(day?.toISODate()).toBe('2027-06-03');
			expect(day?.zoneName).toBe(ZONE);
			expect(scrollToDay).not.toHaveBeenCalled();
			expect(document.activeElement).toBe(document.body);
		});

		it('once the days are drawn, puts the day at the top instantly, then focuses the meal without scrolling', () => {
			const focus = vi.spyOn(HTMLElement.prototype, 'focus');
			renderFollow();
			registered().focusMeal(request('meal-1'));

			arrive();

			const [day, behavior] = scrollToDay.mock.lastCall ?? [];
			expect(day?.toISODate()).toBe('2027-06-03');
			expect(behavior).toBe('instant');
			expect(document.activeElement).toBe(
				document.querySelector('[data-meal-card="meal-1"]'),
			);
			expect(focus).toHaveBeenCalledWith({ preventScroll: true });
			expect(scrollToDay.mock.invocationCallOrder[0]).toBeLessThan(
				focus.mock.invocationCallOrder[0] as number,
			);
			focus.mockRestore();
		});

		it("focuses the day once the days are drawn, when the meal isn't there", () => {
			renderFollow();
			registered().focusMeal(request('meal-missing'));

			arrive();

			expect(document.activeElement).toBe(
				document.querySelector('[data-day="2027-06-03"]'),
			);
		});
	});

	it('focuses nothing before the list is drawn', () => {
		drawList();
		renderFollow({ current: null });

		registered().focusMeal(request('meal-1'));

		expect(document.activeElement).toBe(document.body);
	});
});
