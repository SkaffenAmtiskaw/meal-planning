import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { MealReadView } from './MealReadView';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('./_components/MealModalHeader/MealModalHeader', () => ({
	MealModalHeader: vi.fn(() => null),
}));
vi.mock('./_components/MealModalDishList/MealModalDishList', () => ({
	MealModalDishList: vi.fn(() => null),
}));

describe('MealReadView', () => {
	it('renders (coverage only, no logic)', () => {
		render(
			<MealReadView
				meal={{
					id: 'meal-1',
					date: '2026-11-29',
					name: 'Dinner',
					borderColor: '#000',
					dishes: [],
				}}
				plannerId="planner-1"
				onClose={vi.fn()}
			/>,
		);
	});
});
