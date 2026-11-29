import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Paper, Text } from '@mantine/core';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { TAG_COLORS } from '@/_theme/colors';

import { WeekMealCard } from './WeekMealCard';

import { DishLink } from '../DishLink/DishLink';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));
vi.mock('../DishLink/DishLink', () => ({
	DishLink: vi.fn(({ dish, tabIndex }) => (
		<span data-testid="dish-link" data-tab-index={tabIndex}>
			{dish.name}
		</span>
	)),
}));

describe('WeekMealCard', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	const baseMeal = makeCalendarMeal({ date: '2024-01-01', color: 'honey' });

	it("fills, borders and colors the card's text in the meal's color", () => {
		render(
			<WeekMealCard
				meal={{ ...baseMeal, description: 'Family meal' }}
				plannerId="planner-1"
			/>,
		);
		expect(Paper).toHaveBeenCalledWith(
			expect.objectContaining({
				bg: TAG_COLORS.honey.bg,
				bd: `1px solid ${TAG_COLORS.honey.border}`,
			}),
			undefined,
		);
		const textColor = expect.objectContaining({ c: TAG_COLORS.honey.text });
		expect(Text).toHaveBeenCalledTimes(2);
		expect(Text).toHaveBeenNthCalledWith(1, textColor, undefined);
		expect(Text).toHaveBeenNthCalledWith(2, textColor, undefined);
	});

	it('renders description conditionally', () => {
		const mealWithDescription = { ...baseMeal, description: 'Family meal' };
		const { rerender } = render(
			<WeekMealCard meal={mealWithDescription} plannerId="planner-1" />,
		);
		expect(screen.getByText('Family meal')).toBeDefined();

		rerender(<WeekMealCard meal={baseMeal} plannerId="planner-1" />);
		expect(screen.queryByText('Family meal')).toBeNull();
	});

	it('renders a DishLink for each dish', () => {
		const meal = makeCalendarMeal({
			dishes: [
				{
					_id: 'dish-1',
					name: 'Soup',
					source: { url: 'https://example.com/soup' },
				},
				{
					_id: 'dish-2',
					name: 'Pasta',
					source: { saved: { _id: 'recipe-1' } },
				},
			],
		});
		render(<WeekMealCard meal={meal} plannerId="planner-1" />);

		expect(DishLink).toHaveBeenCalledTimes(2);
		expect(screen.getByText('Soup')).toBeDefined();
		expect(screen.getByText('Pasta')).toBeDefined();
	});

	it('removes dish links from the tab order', () => {
		const meal = makeCalendarMeal({
			dishes: [
				{
					_id: 'dish-3',
					name: 'Soup',
					source: { url: 'https://example.com/soup' },
				},
			],
		});
		render(<WeekMealCard meal={meal} plannerId="planner-1" />);
		expect(screen.getByTestId('dish-link').getAttribute('data-tab-index')).toBe(
			'-1',
		);
	});

	it('still calls onClick when the card is clicked', () => {
		const onClick = vi.fn();
		render(
			<WeekMealCard meal={baseMeal} plannerId="planner-1" onClick={onClick} />,
		);

		fireEvent.click(screen.getByTestId('week-meal-card'));
		expect(onClick).toHaveBeenCalledTimes(1);
	});
});
