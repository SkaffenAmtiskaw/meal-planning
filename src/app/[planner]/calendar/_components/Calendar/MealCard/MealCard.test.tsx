import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { TAG_COLORS } from '@/_theme/colors';

import { MealCard } from './MealCard';

import type { CalendarMeal } from '../types';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));

vi.mock('../_components/MealDishList/MealDishList', () => ({
	MealDishList: vi.fn(() => <ul data-testid="meal-dish-list" />),
}));

const baseMeal = makeCalendarMeal({
	name: 'Grilled Salmon',
	color: 'honey',
	dishes: [],
});

function renderCard(meal: CalendarMeal = baseMeal) {
	return render(<MealCard meal={meal} plannerId="planner-1" />);
}

describe('MealCard', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('shows the description when the meal has one', () => {
		renderCard({ ...baseMeal, description: 'With lemon and herbs' });

		expect(screen.getByText('With lemon and herbs')).toBeDefined();
	});

	it('shows no description when the meal has none', () => {
		renderCard();

		expect(screen.getByTestId('meal-card').textContent).toBe('Grilled Salmon');
	});

	it("draws the rail in the meal's tag color", () => {
		renderCard();

		const card = screen.getByTestId('meal-card');
		expect(card.style.borderLeft).toBe(`4px solid ${TAG_COLORS.honey.border}`);
	});

	it('draws the dish list when the meal has dishes', () => {
		renderCard({ ...baseMeal, dishes: [{ _id: 'dish-1', name: 'Salmon' }] });

		expect(screen.getByTestId('meal-dish-list')).toBeDefined();
	});

	it('draws no dish list when the meal has no dishes', () => {
		renderCard();

		expect(screen.queryByTestId('meal-dish-list')).toBeNull();
	});

	it('shows the actions it is given', () => {
		render(
			<MealCard
				meal={baseMeal}
				plannerId="planner-1"
				actions={<button type="button">Edit</button>}
			/>,
		);

		expect(screen.getByRole('button', { name: 'Edit' })).toBeDefined();
	});
});
