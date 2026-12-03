import { render } from '@testing-library/react';
import { beforeEach, describe, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { ListMealCard } from './ListMealCard';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('#calendar/_components/MealCard/MealCard', () => ({
	MealCard: vi.fn(() => <div data-testid="meal-card" />),
}));

vi.mock('./DesktopMealCardActions', () => ({
	DesktopMealCardActions: vi.fn(() => null),
}));

describe('ListMealCard', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('renders (coverage only, no logic)', () => {
		render(
			<ListMealCard
				meal={makeCalendarMeal({ name: 'Grilled Salmon' })}
				plannerId="planner-1"
			/>,
		);
	});
});
