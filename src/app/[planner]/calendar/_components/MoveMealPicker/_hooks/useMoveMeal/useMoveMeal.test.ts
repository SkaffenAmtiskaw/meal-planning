import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import type { MealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/types';
import { goToMeal } from '#mocks/@app/[planner]/calendar/_components/_hooks/useGoToMeal/useGoToMeal';
import { keepPlace } from '#mocks/@app/[planner]/calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import { moveMeal } from '@/_actions/calendar';
import { type UndoBar, useModalCheck, useSnackbar, useUndoBar } from '@/_hooks';

import { useMoveMeal } from './useMoveMeal';

vi.mock(
	'@/_actions/calendar',
	async () => await import('#mocks/@/_actions/calendar'),
);
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'#calendar/_components/_hooks/useGoToMeal/useGoToMeal',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useGoToMeal/useGoToMeal'
		),
);
vi.mock(
	'#calendar/_components/_hooks/useKeepPlace/useKeepPlace',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useKeepPlace/useKeepPlace'
		),
);

const plannerId = 'planner-1';
const mealId = 'dinner';
// The meal as the screen shows it, on Thursday.
const meal = makeCalendarMeal({ id: mealId, date: '2026-09-24' });
const returnFocus = vi.fn();
const focusReturn: MealFocusReturn = {
	buttonRef: { current: null },
	returnFocus,
};
const show = vi.fn();

const renderMove = () =>
	renderHook(() => useMoveMeal({ plannerId, meal, focusReturn }));

// Moves the meal from Thursday to Friday. It was the second of Thursday's meals.
const moveToFriday = async () => {
	vi.mocked(moveMeal).mockResolvedValueOnce({
		ok: true,
		data: { fromDate: '2026-09-24', fromIndex: 1 },
	});
	const { result } = renderMove();
	await act(() => result.current.moveTo('2026-09-25'));
	return result;
};

const undoBar = (): UndoBar => {
	const bar = vi.mocked(vi.mocked(useUndoBar)()).mock.lastCall?.[0];
	if (!bar) throw new Error('No Undo bar was shown');
	return bar;
};

describe('useMoveMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(useSnackbar).mockReturnValue({ show });
	});

	it('moves the meal to the day', async () => {
		await moveToFriday();

		expect(moveMeal).toHaveBeenCalledWith({
			plannerId,
			mealId,
			toDate: '2026-09-25',
		});
	});

	it("saves nothing when the meal's own day is picked", async () => {
		const { result } = renderMove();

		await act(() => result.current.moveTo('2026-09-24'));

		expect(moveMeal).not.toHaveBeenCalled();
		expect(goToMeal).not.toHaveBeenCalled();
		expect(show).not.toHaveBeenCalled();
	});

	it('takes the user to the meal on its new day once it has moved', async () => {
		await moveToFriday();

		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId,
			date: '2026-09-25',
		});
	});

	describe('with a modal open once the move has saved', () => {
		const button = document.createElement('button');
		// The button that had focus as the move saved, such as one in a modal opened since.
		const elsewhere = document.createElement('button');

		beforeEach(() => {
			vi.mocked(vi.mocked(useModalCheck)()).mockReturnValue(true);
			document.body.append(button, elsewhere);
			elsewhere.focus();
		});

		afterEach(() => {
			focusReturn.buttonRef.current = null;
			document.body.replaceChildren();
		});

		it('goes back to the Move to… button in the modal, leaving the calendar behind it alone', async () => {
			focusReturn.buttonRef.current = button;

			await moveToFriday();

			expect(document.activeElement).toBe(button);
			expect(goToMeal).not.toHaveBeenCalled();
		});

		it("leaves focus and the calendar alone when the modal doesn't show the Move to… button, such as another meal's", async () => {
			await moveToFriday();

			expect(document.activeElement).toBe(elsewhere);
			expect(returnFocus).not.toHaveBeenCalled();
			expect(goToMeal).not.toHaveBeenCalled();
		});
	});

	it('shows the move with Undo once it has saved', async () => {
		await moveToFriday();

		expect(undoBar()).toMatchObject({
			message: 'Moved to Fri, Sep 25',
			undoneMessage: 'Moved back to Thu, Sep 24',
			undoFailedMessage: "Couldn't undo the move.",
			origin: focusReturn.buttonRef,
		});
		expect(show).not.toHaveBeenCalled();
	});

	it('is moving until the save settles', async () => {
		let settle = (_: Awaited<ReturnType<typeof moveMeal>>) => {};
		vi.mocked(moveMeal).mockReturnValueOnce(
			new Promise((resolve) => {
				settle = resolve;
			}),
		);
		const { result } = renderMove();
		expect(result.current.moving).toBe(false);

		let moved: Promise<void> = Promise.resolve();
		act(() => {
			moved = result.current.moveTo('2026-09-25');
		});
		expect(result.current.moving).toBe(true);

		await act(async () => {
			settle({ ok: true, data: { fromDate: '2026-09-24', fromIndex: 1 } });
			await moved;
		});
		expect(result.current.moving).toBe(false);
	});

	// The server puts a meal at the end of a day that got shorter since, so this also covers that.
	it('Undo moves the meal back to its old day, at the place it had there', async () => {
		await moveToFriday();
		const onUndone = vi.fn();

		let undone: boolean | undefined;
		await act(async () => {
			undone = await undoBar().undo(onUndone);
		});

		expect(moveMeal).toHaveBeenLastCalledWith({
			plannerId,
			mealId,
			toDate: '2026-09-24',
			index: 1,
		});
		expect(onUndone).toHaveBeenCalledOnce();
		expect(undone).toBe(true);
	});

	it('Undo goes back to the day the server moved the meal from, when the screen showed another', async () => {
		vi.mocked(moveMeal).mockResolvedValueOnce({
			ok: true,
			data: { fromDate: '2026-09-23', fromIndex: 0 },
		});
		const { result } = renderMove();
		await act(() => result.current.moveTo('2026-09-25'));

		expect(undoBar().undoneMessage).toBe('Moved back to Wed, Sep 23');
		await act(async () => {
			await undoBar().undo(vi.fn());
		});
		expect(moveMeal).toHaveBeenLastCalledWith({
			plannerId,
			mealId,
			toDate: '2026-09-23',
			index: 0,
		});
	});

	it.each([
		[
			'fails',
			() =>
				vi
					.mocked(moveMeal)
					.mockResolvedValueOnce({ ok: false, error: 'Meal not found' }),
		],
		[
			'throws',
			() => vi.mocked(moveMeal).mockRejectedValueOnce(new Error('offline')),
		],
	])('Undo reports that it failed when the save %s', async (_case, fail) => {
		await moveToFriday();
		fail();
		const onUndone = vi.fn();

		let undone: boolean | undefined;
		await act(async () => {
			undone = await undoBar().undo(onUndone);
		});

		expect(onUndone).not.toHaveBeenCalled();
		expect(undone).toBe(false);
	});

	it('goes to the meal on the day the server moved it from once Undo has worked, when the screen showed another', async () => {
		vi.mocked(moveMeal).mockResolvedValueOnce({
			ok: true,
			data: { fromDate: '2026-09-23', fromIndex: 0 },
		});
		const { result } = renderMove();
		await act(() => result.current.moveTo('2026-09-25'));

		goToMeal.mockClear();

		undoBar().returnFocus();

		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId,
			date: '2026-09-23',
		});
	});

	it("× keeps the user's place unless the meal's new day is on screen, where it goes to the meal", async () => {
		await moveToFriday();
		goToMeal.mockClear();

		undoBar().onClose();

		expect(keepPlace).toHaveBeenCalledExactlyOnceWith(
			'2026-09-25',
			expect.any(Function),
		);
		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId,
			date: '2026-09-25',
		});
	});

	it.each([
		[
			'fails',
			() =>
				vi
					.mocked(moveMeal)
					.mockResolvedValueOnce({ ok: false, error: 'Meal not found' }),
		],
		[
			'throws',
			() => vi.mocked(moveMeal).mockRejectedValueOnce(new Error('offline')),
		],
	])('shows a red bar about the day the meal is still on, and no Undo, when the move %s', async (_case, fail) => {
		fail();
		const { result } = renderMove();

		await act(() => result.current.moveTo('2026-09-25'));

		expect(goToMeal).not.toHaveBeenCalled();
		expect(vi.mocked(useUndoBar)()).not.toHaveBeenCalled();
		expect(show).toHaveBeenCalledWith({
			message: "Couldn't move this meal. Try again.",
			tone: 'failure',
			origin: focusReturn.buttonRef,
			onClose: expect.any(Function),
		});
		show.mock.lastCall?.[0].onClose();
		expect(keepPlace).toHaveBeenCalledExactlyOnceWith(
			'2026-09-24',
			expect.any(Function),
		);
		expect(returnFocus).toHaveBeenCalledWith({
			date: '2026-09-24',
			fallbackDate: '2026-09-24',
		});
	});
});
