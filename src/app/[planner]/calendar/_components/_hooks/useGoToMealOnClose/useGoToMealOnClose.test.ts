import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import type { MealFocusTargetKind } from '#calendar/_components/_hooks/useCalendarFocus';
import { useCalendarMeals } from '#calendar/_hooks/useCalendarMeals';
import { goToMeal } from '#mocks/@app/[planner]/calendar/_components/_hooks/useGoToMeal/useGoToMeal';

import { useGoToMealOnClose } from './useGoToMealOnClose';

vi.mock(
	'#calendar/_components/_hooks/useGoToMeal/useGoToMeal',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useGoToMeal/useGoToMeal'
		),
);
vi.mock(
	'#calendar/_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);

const DEC_17 = '2026-12-17';
const FEB_10 = '2027-02-10';

const close = vi.fn();

const lunch = makeCalendarMeal({ id: 'lunch', date: '2026-12-20' });

// What the calendar's next render finds: Dinner on this day, or gone.
const putDinnerOn = (date: string | null) =>
	vi
		.mocked(useCalendarMeals)
		.mockReturnValue(
			date === null
				? [lunch]
				: [lunch, makeCalendarMeal({ id: 'dinner', date })],
		);

const openDinner = (target: MealFocusTargetKind = 'card') =>
	renderHook(
		({ mealId }: { mealId: string | undefined }) =>
			useGoToMealOnClose({ mealId, close, target }),
		{ initialProps: { mealId: 'dinner' as string | undefined } },
	);

describe('useGoToMealOnClose', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		putDinnerOn(DEC_17);
	});

	it('closes the modal, and goes to the meal only once the modal has faded out', () => {
		const { result } = openDinner();

		act(() => result.current.handleClose());
		expect(close).toHaveBeenCalledOnce();
		expect(goToMeal).not.toHaveBeenCalled();

		act(() => result.current.onExitTransitionEnd());
		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId: 'dinner',
			date: DEC_17,
		});
	});

	it("asks for the meal's Edit button when that's the target it's given", () => {
		const { result } = openDinner('editButton');

		act(() => result.current.handleClose());
		act(() => result.current.onExitTransitionEnd());

		expect(goToMeal).toHaveBeenCalledWith(
			expect.objectContaining({ target: 'editButton' }),
		);
	});

	it.each([
		['a move', DEC_17, FEB_10],
		['an Undo', FEB_10, DEC_17],
	])("goes to the meal's new day when %s finishes while the modal fades out", (_change, from, to) => {
		putDinnerOn(from);
		const { result, rerender } = openDinner();
		// Mantine keeps the callback from the render where the close began.
		const { handleClose, onExitTransitionEnd } = result.current;

		act(() => handleClose());
		rerender({ mealId: undefined });
		putDinnerOn(to);
		rerender({ mealId: undefined });
		act(() => onExitTransitionEnd());

		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId: 'dinner',
			date: to,
		});
	});

	it('still goes to the meal after a second close with no meal open, such as from a save that finishes late', () => {
		const { result, rerender } = openDinner();
		// The save took its callback while the meal was open.
		const { handleClose } = result.current;

		act(() => handleClose());
		rerender({ mealId: undefined });
		act(() => handleClose());
		act(() => result.current.onExitTransitionEnd());

		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId: 'dinner',
			date: DEC_17,
		});
	});

	it('goes to the day the meal was last on when it was deleted in the modal', () => {
		const { result, rerender } = openDinner();
		putDinnerOn(FEB_10);
		rerender({ mealId: 'dinner' });

		act(() => result.current.handleClose());
		putDinnerOn(null);
		rerender({ mealId: undefined });
		act(() => result.current.onExitTransitionEnd());

		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId: 'dinner',
			date: FEB_10,
		});
	});

	it('goes to the meal only once for one close', () => {
		const { result } = openDinner();

		act(() => result.current.handleClose());
		act(() => result.current.onExitTransitionEnd());
		act(() => result.current.onExitTransitionEnd());

		expect(goToMeal).toHaveBeenCalledOnce();
	});

	it('closes the modal when its meal goes, such as when another member deletes it, and goes to the day it was last on', () => {
		const { result, rerender } = openDinner();
		putDinnerOn(FEB_10);
		rerender({ mealId: 'dinner' });

		putDinnerOn(null);
		rerender({ mealId: 'dinner' });
		expect(close).toHaveBeenCalledOnce();
		expect(goToMeal).not.toHaveBeenCalled();

		rerender({ mealId: undefined });
		act(() => result.current.onExitTransitionEnd());
		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId: 'dinner',
			date: FEB_10,
		});
	});

	it('does nothing more when a meal whose modal has closed comes back, such as from an Undo', () => {
		const { result, rerender } = openDinner();
		putDinnerOn(null);
		rerender({ mealId: 'dinner' });
		rerender({ mealId: undefined });
		act(() => result.current.onExitTransitionEnd());

		putDinnerOn(DEC_17);
		rerender({ mealId: undefined });

		expect(close).toHaveBeenCalledOnce();
		expect(goToMeal).toHaveBeenCalledOnce();
	});

	it("goes to the meal's day only once when the form's own delete closes the modal after the meal has gone", () => {
		const { result, rerender } = openDinner();
		// The delete took its callback while the meal was open.
		const { handleClose } = result.current;
		putDinnerOn(null);
		rerender({ mealId: 'dinner' });
		rerender({ mealId: undefined });

		act(() => handleClose());
		act(() => result.current.onExitTransitionEnd());

		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId: 'dinner',
			date: DEC_17,
		});
	});
});
