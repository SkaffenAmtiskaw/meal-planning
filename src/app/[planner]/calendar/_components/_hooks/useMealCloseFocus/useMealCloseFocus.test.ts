import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
	type MealFocusTargetKind,
	useCalendarFocus,
} from '#calendar/_components/_hooks/useCalendarFocus';

import { type Meal as FocusMeal, useMealCloseFocus } from './useMealCloseFocus';

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

type Meal = FocusMeal | null;

const focusMeal = vi.fn();
const close = vi.fn();

const renderFocus = (meal: Meal, target: MealFocusTargetKind = 'card') =>
	renderHook(
		({ meal }: { meal: Meal }) => useMealCloseFocus(meal, close, target),
		{ initialProps: { meal } },
	);

describe('useMealCloseFocus', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarFocus).mockReturnValue({
			focusMeal,
			focusDay: vi.fn(),
		});
	});

	it('closes the modal', () => {
		const { result } = renderFocus({ id: 'meal-1', date: '2026-11-29' });

		result.current.handleClose();

		expect(close).toHaveBeenCalledOnce();
	});

	it('sends focus to the meal only once the box has finished closing', () => {
		const { result } = renderFocus({ id: 'meal-1', date: '2026-11-29' });

		act(() => result.current.handleClose());
		expect(focusMeal).not.toHaveBeenCalled();

		act(() => result.current.onExitTransitionEnd());
		expect(focusMeal).toHaveBeenCalledWith({
			target: 'card',
			mealId: 'meal-1',
			date: '2026-11-29',
			fallbackDate: '2026-11-29',
		});
	});

	it("asks for the meal's Edit button when that's the target it's given", () => {
		const { result } = renderFocus(
			{ id: 'meal-1', date: '2026-11-29' },
			'editButton',
		);

		act(() => result.current.handleClose());
		act(() => result.current.onExitTransitionEnd());

		expect(focusMeal).toHaveBeenCalledWith(
			expect.objectContaining({ target: 'editButton', mealId: 'meal-1' }),
		);
	});

	it('falls back on the day the meal was on when the modal opened', () => {
		const { result, rerender } = renderFocus({
			id: 'meal-1',
			date: '2026-11-29',
		});
		rerender({ meal: { id: 'meal-1', date: '2026-12-01' } });

		act(() => result.current.handleClose());
		act(() => result.current.onExitTransitionEnd());

		expect(focusMeal).toHaveBeenCalledWith({
			target: 'card',
			mealId: 'meal-1',
			date: '2026-12-01',
			fallbackDate: '2026-11-29',
		});
	});

	it('falls back on where the meal was when this open began, not an earlier one', () => {
		const { result, rerender } = renderFocus({
			id: 'meal-1',
			date: '2026-12-01',
		});
		act(() => result.current.handleClose());
		rerender({ meal: null });
		act(() => result.current.onExitTransitionEnd());
		rerender({ meal: { id: 'meal-1', date: '2026-12-01' } });
		rerender({ meal: { id: 'meal-1', date: '2026-12-05' } });

		act(() => result.current.handleClose());
		act(() => result.current.onExitTransitionEnd());

		expect(focusMeal).toHaveBeenLastCalledWith({
			target: 'card',
			mealId: 'meal-1',
			date: '2026-12-05',
			fallbackDate: '2026-12-01',
		});
	});

	it("a close from a click sends the meal's day, not the click", () => {
		const { result } = renderFocus({ id: 'meal-1', date: '2026-11-29' });
		const handleClose: (...args: unknown[]) => void =
			result.current.handleClose;

		act(() => handleClose({ type: 'click' }));
		act(() => result.current.onExitTransitionEnd());

		expect(focusMeal).toHaveBeenCalledWith(
			expect.objectContaining({ date: '2026-11-29' }),
		);
	});

	it('a close after a save closes the modal and sends focus to the day it saved, falling back on the meal as it was', () => {
		const { result } = renderFocus({ id: 'meal-1', date: '2026-11-29' });

		act(() => result.current.closeAfterSave('2027-06-03'));
		expect(close).toHaveBeenCalledOnce();
		act(() => result.current.onExitTransitionEnd());

		expect(focusMeal).toHaveBeenCalledWith({
			target: 'card',
			mealId: 'meal-1',
			date: '2027-06-03',
			fallbackDate: '2026-11-29',
		});
	});

	it('sends focus only once for one close', () => {
		const { result } = renderFocus({ id: 'meal-1', date: '2026-11-29' });

		act(() => result.current.handleClose());
		act(() => result.current.onExitTransitionEnd());
		act(() => result.current.onExitTransitionEnd());

		expect(focusMeal).toHaveBeenCalledOnce();
	});

	it('sends no focus when the box closes without a close, such as when the meal is removed', () => {
		const { result, rerender } = renderFocus({
			id: 'meal-1',
			date: '2026-11-29',
		});
		rerender({ meal: null });

		act(() => result.current.onExitTransitionEnd());

		expect(focusMeal).not.toHaveBeenCalled();
	});
});
