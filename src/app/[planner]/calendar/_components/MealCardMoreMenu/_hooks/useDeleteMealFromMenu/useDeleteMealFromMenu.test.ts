import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useDeleteMeal } from '#calendar/_components/_hooks/useDeleteMeal';
import { focusMeal } from '#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus';
import { keepPlace } from '#mocks/@app/[planner]/calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import { useSnackbar } from '@/_hooks';

import { useDeleteMealFromMenu } from './useDeleteMealFromMenu';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'#calendar/_components/_hooks/useKeepPlace/useKeepPlace',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useKeepPlace/useKeepPlace'
		),
);
vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);
vi.mock(
	'#calendar/_components/_hooks/useDeleteMeal',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useDeleteMeal'
		),
);

const plannerId = 'planner-1';
const meal = makeCalendarMeal({ id: 'dinner', date: '2026-11-22' });
const returnFocus = vi.fn();
const show = vi.fn();
const deleteMeal = vi.fn();

const renderDelete = () =>
	renderHook(() => useDeleteMealFromMenu({ plannerId, meal, returnFocus }));

const failDelete = async () => {
	deleteMeal.mockResolvedValueOnce({ ok: false, error: 'Meal not found' });
	const { result } = renderDelete();
	await act(() => result.current.deleteMeal());
};

describe('useDeleteMealFromMenu', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(useSnackbar).mockReturnValue({ show });
		vi.mocked(useDeleteMeal).mockReturnValue({
			deleteMeal,
			deleting: false,
			error: null,
			reset: vi.fn(),
		});
	});

	it('deletes the meal from its planner', async () => {
		const { result } = renderDelete();

		await act(() => result.current.deleteMeal());

		expect(useDeleteMeal).toHaveBeenCalledWith(
			expect.objectContaining({ plannerId, meal }),
		);
		expect(deleteMeal).toHaveBeenCalledOnce();
	});

	// The card and its ⋯ are about to go, so focus falls through to the meal's day.
	it("asks for the meal's card once the delete has saved, which falls back to its day", () => {
		renderDelete();

		vi.mocked(useDeleteMeal).mock.lastCall?.[0].onDeleted();

		expect(focusMeal).toHaveBeenCalledWith({
			target: 'card',
			mealId: 'dinner',
			date: '2026-11-22',
			fallbackDate: '2026-11-22',
		});
		expect(returnFocus).not.toHaveBeenCalled();
	});

	it('shows nothing more once the delete has saved, since the delete shows its own Undo bar', async () => {
		deleteMeal.mockResolvedValueOnce({ ok: true, data: {} });
		const { result } = renderDelete();

		await act(() => result.current.deleteMeal());

		expect(show).not.toHaveBeenCalled();
		expect(returnFocus).not.toHaveBeenCalled();
	});

	it.each([
		['fails', { ok: false, error: 'Meal not found' }],
		['throws', undefined],
	])('shows a red bar and sends focus back to ⋯ when the delete %s', async (_case, result) => {
		deleteMeal.mockResolvedValueOnce(result);
		const { result: hook } = renderDelete();

		await act(() => hook.current.deleteMeal());

		expect(show).toHaveBeenCalledWith({
			message: "Couldn't delete this meal. Try again.",
			tone: 'failure',
			onClose: expect.any(Function),
		});
		expect(returnFocus).toHaveBeenCalledWith({
			date: '2026-11-22',
			fallbackDate: '2026-11-22',
		});
	});

	it("× on the red bar keeps the user's place unless the meal's day is on screen, where it goes back to ⋯", async () => {
		await failDelete();
		returnFocus.mockClear();

		show.mock.lastCall?.[0].onClose({ onPage: true });

		expect(keepPlace).toHaveBeenCalledExactlyOnceWith(
			'2026-11-22',
			expect.any(Function),
		);
		expect(returnFocus).toHaveBeenCalledWith({
			date: '2026-11-22',
			fallbackDate: '2026-11-22',
		});
	});
});
