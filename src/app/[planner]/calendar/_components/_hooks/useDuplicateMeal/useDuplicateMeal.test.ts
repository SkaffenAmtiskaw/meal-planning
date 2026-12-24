import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { goToMeal } from '#mocks/@app/[planner]/calendar/_components/_hooks/useGoToMeal/useGoToMeal';
import { keepPlace } from '#mocks/@app/[planner]/calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import { duplicateMeal } from '@/_actions/calendar';
import { useSnackbar } from '@/_hooks';

import { useDuplicateMeal } from './useDuplicateMeal';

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
const meal = makeCalendarMeal({ id: 'borscht', date: '2026-09-24' });
const returnFocus = vi.fn();
const focusReturn = { buttonRef: { current: null }, returnFocus };
const show = vi.fn();

const renderDuplicate = () =>
	renderHook(() => useDuplicateMeal({ plannerId, meal, focusReturn }));

const copyToFriday = async () => {
	const { result } = renderDuplicate();
	await act(() => result.current.duplicateTo('2026-09-25'));
	return result;
};

describe('useDuplicateMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(useSnackbar).mockReturnValue({ show });
	});

	it('copies the meal to the day', async () => {
		await copyToFriday();

		expect(duplicateMeal).toHaveBeenCalledWith({
			plannerId,
			mealId: 'borscht',
			toDate: '2026-09-25',
		});
	});

	it('shows the copy, with no Undo, once it has saved', async () => {
		await copyToFriday();

		expect(show).toHaveBeenCalledOnce();
		expect(show).toHaveBeenCalledWith({
			message: 'Copied to Fri, Sep 25',
			origin: focusReturn.buttonRef,
			returnFocus: expect.any(Function),
		});
	});

	it('leaves the calendar and focus where they are once it has saved', async () => {
		await copyToFriday();

		expect(goToMeal).not.toHaveBeenCalled();
		expect(returnFocus).not.toHaveBeenCalled();
	});

	// The original stays where it was, so focus goes back to it, not to the copy's day.
	it("sends focus back to the original meal's day if the copy's bar replaces one whose button was pressed", async () => {
		await copyToFriday();

		show.mock.lastCall?.[0].returnFocus();

		expect(returnFocus).toHaveBeenCalledWith({
			date: '2026-09-24',
			fallbackDate: '2026-09-24',
		});
	});

	it('is duplicating until the save settles', async () => {
		let settle = (_: Awaited<ReturnType<typeof duplicateMeal>>) => {};
		vi.mocked(duplicateMeal).mockReturnValueOnce(
			new Promise((resolve) => {
				settle = resolve;
			}),
		);
		const { result } = renderDuplicate();
		expect(result.current.duplicating).toBe(false);

		let copied: Promise<void> = Promise.resolve();
		act(() => {
			copied = result.current.duplicateTo('2026-09-25');
		});
		expect(result.current.duplicating).toBe(true);

		await act(async () => {
			settle({ ok: true, data: undefined });
			await copied;
		});
		expect(result.current.duplicating).toBe(false);
	});

	it.each([
		[
			'fails',
			() =>
				vi
					.mocked(duplicateMeal)
					.mockResolvedValueOnce({ ok: false, error: 'Meal not found' }),
		],
		[
			'throws',
			() =>
				vi.mocked(duplicateMeal).mockRejectedValueOnce(new Error('offline')),
		],
	])('shows a red bar with no Try again when the copy %s', async (_case, fail) => {
		fail();

		await copyToFriday();

		expect(show).toHaveBeenCalledOnce();
		expect(show).toHaveBeenCalledWith({
			message: "Couldn't copy this meal. Try again.",
			tone: 'failure',
			origin: focusReturn.buttonRef,
			onClose: expect.any(Function),
		});
	});

	it("× on the red bar keeps the user's place unless the original meal's day is on screen, where it goes back to the meal", async () => {
		vi.mocked(duplicateMeal).mockResolvedValueOnce({
			ok: false,
			error: 'Meal not found',
		});
		await copyToFriday();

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
