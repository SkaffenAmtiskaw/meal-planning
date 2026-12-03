import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { MealCalendar } from './MealCalendar';
import { MonthMealCard } from './MonthMealCard';

import { MonthGrid } from '../Calendar';
import type { MonthGridMeal } from '../Calendar';
import { useCalendarMeals } from '../../_hooks/useCalendarMeals';
import { useCalendarModal } from '../../_hooks/useCalendarModal';

vi.mock(
	'../../_hooks/useCalendarModal',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarModal'),
);

vi.mock('../Calendar', async () => ({
	MonthGrid: vi.fn(({ meals, renderMeal }) => (
		<div data-testid="month-grid">
			{meals?.map((meal: MonthGridMeal, index: number) => (
				<div key={meal.id} data-testid="grid-meal">
					{renderMeal
						? renderMeal(meal, {
								tabIndex: index === 0 ? 0 : -1,
								ref: vi.fn(),
							})
						: meal.name}
				</div>
			))}
		</div>
	)),
}));

vi.mock('./MonthMealCard', async () => ({
	MonthMealCard: vi.fn(({ meal, onClick, tabIndex, ref }) => (
		<button
			data-testid="month-meal-card"
			data-meal-id={meal.id}
			data-tabindex={tabIndex}
			data-has-ref={ref ? 'true' : 'false'}
			onClick={onClick}
			type="button"
		>
			{meal.name}
		</button>
	)),
}));

vi.mock(
	'../../_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);

const open = vi.fn();

describe('MealCalendar', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(useCalendarModal).mockReturnValue({
			state: { type: null, data: null },
			open,
			close: vi.fn(),
		});
	});

	const mockCalendarMeals = [
		makeCalendarMeal({ id: 'meal-1', date: '2024-01-15', name: 'Breakfast' }),
	];

	it("passes the calendar's meals to MonthGrid", () => {
		vi.mocked(useCalendarMeals).mockReturnValue(mockCalendarMeals);

		render(<MealCalendar />);

		const monthGridCall = vi.mocked(MonthGrid).mock.calls[0][0];
		expect(monthGridCall.meals).toBe(mockCalendarMeals);
	});

	it('hands MonthMealCard the calendar meal for the grid meal it renders', () => {
		vi.mocked(useCalendarMeals).mockReturnValue(mockCalendarMeals);

		render(<MealCalendar />);

		expect(screen.getAllByTestId('month-meal-card')).toHaveLength(1);
		expect(vi.mocked(MonthMealCard).mock.calls[0][0].meal).toBe(
			mockCalendarMeals[0],
		);
	});

	it('returns null when renderMeal is called with a missing meal id', () => {
		vi.mocked(useCalendarMeals).mockReturnValue(mockCalendarMeals);
		render(<MealCalendar />);

		const monthGridCall = vi.mocked(MonthGrid).mock.calls[0][0];
		const result = monthGridCall.renderMeal?.(
			{ id: 'non-existent', date: '2024-01-15', name: 'Missing' },
			{ tabIndex: 0, ref: vi.fn() },
		);

		expect(result).toBeNull();
	});

	it('opens the meal modal with the meal id when a card is clicked', () => {
		vi.mocked(useCalendarMeals).mockReturnValue(mockCalendarMeals);

		render(<MealCalendar />);

		fireEvent.click(screen.getByTestId('month-meal-card'));

		expect(open).toHaveBeenCalledTimes(1);
		expect(open).toHaveBeenCalledWith('meal', { mealId: 'meal-1' });
	});

	it('opens the meal modal with the meal id when MonthGrid onMealClick fires', () => {
		vi.mocked(useCalendarMeals).mockReturnValue(mockCalendarMeals);

		render(<MealCalendar />);

		const monthGridCall = vi.mocked(MonthGrid).mock.calls[0][0];
		const monthGridMeal = {
			id: 'meal-1',
			date: '2024-01-15',
			name: 'Breakfast',
		};
		monthGridCall.onMealClick?.(monthGridMeal);

		expect(open).toHaveBeenCalledTimes(1);
		expect(open).toHaveBeenCalledWith('meal', { mealId: 'meal-1' });
	});
});
