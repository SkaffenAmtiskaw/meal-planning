import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DishesHeading } from '#calendar/_components/DishesHeading/DishesHeading';

import { MealModalDishList } from './MealModalDishList';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('#calendar/_components/DishesHeading/DishesHeading', () => ({
	DishesHeading: vi.fn(() => null),
}));
vi.mock('./_components/MealModalDishRow/MealModalDishRow', () => ({
	MealModalDishRow: vi.fn(({ dish }) => (
		<div data-testid="dish-row">{dish.name}</div>
	)),
}));

describe('MealModalDishList', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('draws a heading with the count and a row for each dish', () => {
		render(
			<MealModalDishList
				dishes={[
					{ _id: 'dish-1', name: 'Eggs' },
					{ _id: 'dish-2', name: 'Toast' },
				]}
				plannerId="planner-1"
			/>,
		);

		expect(vi.mocked(DishesHeading).mock.calls[0][0]).toEqual({ count: 2 });
		expect(
			screen.getAllByTestId('dish-row').map((row) => row.textContent),
		).toEqual(['Eggs', 'Toast']);
	});

	it('draws nothing for a meal with no dishes', () => {
		const { container } = render(
			<MealModalDishList dishes={[]} plannerId="planner-1" />,
		);

		expect(container.firstChild).toBeNull();
		expect(DishesHeading).not.toHaveBeenCalled();
	});
});
