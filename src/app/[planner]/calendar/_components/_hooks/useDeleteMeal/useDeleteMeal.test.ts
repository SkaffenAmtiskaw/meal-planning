import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { focusMeal } from '#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus';
import { goToMeal } from '#mocks/@app/[planner]/calendar/_components/_hooks/useGoToMeal/useGoToMeal';
import { keepPlace } from '#mocks/@app/[planner]/calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import { deleteMeal, restoreMeal } from '@/_actions/calendar';
import { type UndoBar, useSnackbar, useUndoBar } from '@/_hooks';

import { useDeleteMeal } from './useDeleteMeal';

vi.mock(
	'@/_actions/calendar',
	async () => await import('#mocks/@/_actions/calendar'),
);
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);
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
// The meal as the screen shows it, with a dish renamed in the form but not saved.
const meal = makeCalendarMeal({ id: 'dinner', name: 'Dinner - Meatless' });
// The meal as the server stored it.
const stored = {
	_id: 'dinner',
	name: 'Dinner - Meatless (saved)',
	dishes: [{ _id: 'beans', name: 'Refried Beans' }],
};
const onDeleted = vi.fn();
const show = vi.fn();

const renderDelete = () =>
	renderHook(() => useDeleteMeal({ plannerId, meal, onDeleted }));

const deleteDinner = async () => {
	vi.mocked(deleteMeal).mockResolvedValueOnce({
		ok: true,
		data: { date: '2026-09-22', index: 1, meal: stored },
	});
	const { result } = renderDelete();
	await act(() => result.current.deleteMeal());
	return result;
};

const failDelete = async () => {
	vi.mocked(deleteMeal).mockResolvedValueOnce({
		ok: false,
		error: 'Meal not found',
	});
	const { result } = renderDelete();
	await act(() => result.current.deleteMeal());
	return result;
};

const undoBar = (): UndoBar => {
	const bar = vi.mocked(vi.mocked(useUndoBar)()).mock.lastCall?.[0];
	if (!bar) throw new Error('No Undo bar was shown');
	return bar;
};

describe('useDeleteMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(useSnackbar).mockReturnValue({ show });
	});

	it('deletes the meal from its planner', async () => {
		await deleteDinner();

		expect(deleteMeal).toHaveBeenCalledWith({ plannerId, mealId: 'dinner' });
	});

	it('names the meal on the bar as the server stored it, with Undo', async () => {
		await deleteDinner();

		expect(undoBar()).toMatchObject({
			message: 'Deleted Dinner - Meatless (saved)',
			undoneMessage: 'Restored Dinner - Meatless (saved)',
			undoFailedMessage: "Couldn't undo the delete.",
		});
	});

	it('reports the delete once it has saved', async () => {
		await deleteDinner();

		expect(onDeleted).toHaveBeenCalledOnce();
	});

	it('Undo puts the stored meal back on its day at its place', async () => {
		await deleteDinner();
		const onUndone = vi.fn();

		expect(await act(() => undoBar().undo(onUndone))).toBe(true);
		expect(restoreMeal).toHaveBeenCalledWith({
			plannerId,
			date: '2026-09-22',
			index: 1,
			meal: stored,
		});
		expect(onUndone).toHaveBeenCalledOnce();
	});

	it('a failed Undo resolves false, so the bar shows its red failure with Try again', async () => {
		vi.mocked(restoreMeal).mockResolvedValueOnce({
			ok: false,
			error: 'Planner not found',
		});
		await deleteDinner();
		const onUndone = vi.fn();

		expect(await act(() => undoBar().undo(onUndone))).toBe(false);
		expect(onUndone).not.toHaveBeenCalled();
	});

	it('an Undo that throws resolves false too', async () => {
		vi.mocked(restoreMeal).mockRejectedValueOnce(new Error('Network error'));
		await deleteDinner();

		expect(await act(() => undoBar().undo(vi.fn()))).toBe(false);
	});

	it('Undo still works after the component that deleted the meal has gone', async () => {
		vi.mocked(deleteMeal).mockResolvedValueOnce({
			ok: true,
			data: { date: '2026-09-22', index: 1, meal: stored },
		});
		const { result, unmount } = renderDelete();
		await act(() => result.current.deleteMeal());
		unmount();
		const onUndone = vi.fn();

		expect(await act(() => undoBar().undo(onUndone))).toBe(true);
		expect(onUndone).toHaveBeenCalledOnce();
	});

	it('goes to the meal on the day the server deleted it from once Undo has worked', async () => {
		await deleteDinner();

		undoBar().returnFocus();

		expect(goToMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId: 'dinner',
			date: '2026-09-22',
		});
	});

	it("asks for focus on the meal's day once × closes the bar, without moving the calendar", async () => {
		await deleteDinner();

		undoBar().onClose();

		expect(focusMeal).toHaveBeenCalledExactlyOnceWith({
			target: 'card',
			mealId: 'dinner',
			date: '2026-09-22',
			fallbackDate: '2026-09-22',
		});
		expect(goToMeal).not.toHaveBeenCalled();
	});

	it("× keeps the user's place unless the day the server deleted the meal from is on screen", async () => {
		await deleteDinner();

		expect(keepPlace).toHaveBeenCalledExactlyOnceWith(
			'2026-09-22',
			expect.any(Function),
		);
	});

	it('is deleting until the save settles', async () => {
		let settle = (_: Awaited<ReturnType<typeof deleteMeal>>) => {};
		vi.mocked(deleteMeal).mockReturnValueOnce(
			new Promise((resolve) => {
				settle = resolve;
			}),
		);
		const { result } = renderDelete();
		expect(result.current.deleting).toBe(false);

		let deleted: Promise<unknown> = Promise.resolve();
		act(() => {
			deleted = result.current.deleteMeal();
		});
		expect(result.current.deleting).toBe(true);

		await act(async () => {
			settle({
				ok: true,
				data: { date: '2026-09-22', index: 1, meal: stored },
			});
			await deleted;
		});
		expect(result.current.deleting).toBe(false);
	});

	it("resolves to the delete's result, so its caller can tell a failure", async () => {
		vi.mocked(deleteMeal).mockResolvedValueOnce({
			ok: false,
			error: 'Meal not found',
		});
		const { result } = renderDelete();

		await act(async () => {
			await expect(result.current.deleteMeal()).resolves.toEqual({
				ok: false,
				error: 'Meal not found',
			});
		});
	});

	it('hands a failed delete to its caller, with no bar and no report', async () => {
		const result = await failDelete();

		expect(result.current.error).toBe('Meal not found');
		expect(useUndoBar()).not.toHaveBeenCalled();
		expect(show).not.toHaveBeenCalled();
		expect(onDeleted).not.toHaveBeenCalled();
	});

	it('clears a failed delete on reset, as starting a save does', async () => {
		const result = await failDelete();

		act(() => result.current.reset());

		expect(result.current.error).toBeNull();
	});
});
