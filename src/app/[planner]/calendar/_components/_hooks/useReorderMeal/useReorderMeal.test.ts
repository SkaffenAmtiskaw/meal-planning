import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { focusMeal } from '#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus';
import { keepPlace } from '#mocks/@app/[planner]/calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import { reorderMeal } from '@/_actions/calendar';
import { useAnnounce, useSnackbar } from '@/_hooks';

import { useReorderMeal } from './useReorderMeal';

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
	'#calendar/_components/_hooks/useKeepPlace/useKeepPlace',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useKeepPlace/useKeepPlace'
		),
);

const plannerId = 'planner-1';
const meal = makeCalendarMeal({
	id: 'dinner',
	name: 'Dinner - Meatless',
	date: '2026-09-27',
});
const show = vi.fn();
const announce = vi.mocked(useAnnounce)();

const focusOnMoreButton = {
	target: 'moreButton',
	mealId: 'dinner',
	date: '2026-09-27',
	fallbackDate: '2026-09-27',
};

const renderReorder = () =>
	renderHook(() => useReorderMeal({ plannerId, meal }));

const moveDinner = async (direction: 'up' | 'down') => {
	const { result } = renderReorder();
	await act(() => result.current.reorder(direction));
	return result;
};

const failTheSave = () =>
	vi
		.mocked(reorderMeal)
		.mockResolvedValueOnce({ ok: false, error: 'Day changed' });

describe('useReorderMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(useSnackbar).mockReturnValue({ show });
	});

	it('saves the move in the direction chosen', async () => {
		await moveDinner('up');

		expect(reorderMeal).toHaveBeenCalledWith({
			plannerId,
			mealId: 'dinner',
			direction: 'up',
		});
	});

	it.each([
		['up', 'Lunch', 'Moved Dinner - Meatless before Lunch'],
		['down', 'Supper', 'Moved Dinner - Meatless after Supper'],
	] as const)('once a move %s saves, names the meal the save passed, with no bar', async (direction, passedName, spoken) => {
		vi.mocked(reorderMeal).mockResolvedValueOnce({
			ok: true,
			data: { passedName },
		});

		await moveDinner(direction);

		expect(announce).toHaveBeenCalledWith(spoken);
		expect(show).not.toHaveBeenCalled();
	});

	it("sends focus to the moved meal's ⋯ once the move saves", async () => {
		await moveDinner('up');

		expect(focusMeal).toHaveBeenCalledWith(focusOnMoreButton);
	});

	it('is reordering until the save settles', async () => {
		let settle = (_: Awaited<ReturnType<typeof reorderMeal>>) => {};
		vi.mocked(reorderMeal).mockReturnValueOnce(
			new Promise((resolve) => {
				settle = resolve;
			}),
		);
		const { result } = renderReorder();
		expect(result.current.reordering).toBe(false);

		let moved: Promise<void> = Promise.resolve();
		act(() => {
			moved = result.current.reorder('up');
		});
		expect(result.current.reordering).toBe(true);

		await act(async () => {
			settle({ ok: true, data: { passedName: 'Lunch' } });
			await moved;
		});
		expect(result.current.reordering).toBe(false);
	});

	it.each([
		['fails', failTheSave],
		[
			'throws',
			() => vi.mocked(reorderMeal).mockRejectedValueOnce(new Error('offline')),
		],
	])('shows a red bar, and says nothing, when the move %s', async (_case, fail) => {
		fail();

		await moveDinner('up');

		expect(show).toHaveBeenCalledOnce();
		expect(show).toHaveBeenCalledWith({
			message: "Couldn't move this meal. Try again.",
			tone: 'failure',
			onClose: expect.any(Function),
		});
		expect(announce).not.toHaveBeenCalled();
	});

	// The menu leaves focus alone when an item closes it, so without this a keyboard user would be left nowhere.
	it("sends focus to the meal's ⋯ at once when the move fails", async () => {
		failTheSave();

		await moveDinner('up');

		expect(focusMeal).toHaveBeenCalledWith(focusOnMoreButton);
	});

	it("× on the red bar keeps the user's place unless the meal's day is on screen, where it goes to the meal's ⋯", async () => {
		failTheSave();
		await moveDinner('up');
		focusMeal.mockClear();

		show.mock.lastCall?.[0].onClose({ onPage: true });

		expect(keepPlace).toHaveBeenCalledExactlyOnceWith(
			'2026-09-27',
			expect.any(Function),
		);
		expect(focusMeal).toHaveBeenCalledWith(focusOnMoreButton);
	});
});
