import { render } from '@testing-library/react';
import { beforeEach, describe, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { MealCardWithDragHandle } from './MealCardWithDragHandle';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('../../Calendar/MealCard/MealCard', () => ({
	MealCard: vi.fn(() => <div data-testid="meal-card" />),
}));

describe('MealCardWithDragHandle', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('renders (coverage only, no logic)', () => {
		render(
			<MealCardWithDragHandle
				meal={makeCalendarMeal({ name: 'Grilled Salmon' })}
				plannerId="planner-1"
			/>,
		);
	});
});
