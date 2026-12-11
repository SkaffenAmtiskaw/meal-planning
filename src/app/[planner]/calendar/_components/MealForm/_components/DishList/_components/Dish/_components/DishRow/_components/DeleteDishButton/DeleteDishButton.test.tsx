import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { makeDish, makeDishValues, makeMealDishes } from '#builders/dish';
import { useMealDishes } from '#calendar/_components/_hooks/useMealForm';
import { useDish } from '#calendar/_components/MealForm/_components/DishList/_hooks/useDish';

import { DeleteDishButton } from './DeleteDishButton';

import { focusDish } from './_utils/focusDish';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock(
	'#calendar/_components/MealForm/_components/DishList/_hooks/useDish',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_components/DishList/_hooks/useDish'
		),
);
vi.mock('./_utils/focusDish', () => ({ focusDish: vi.fn() }));

const dishes = ['tacos', 'rice', 'salsa'].map((key) =>
	makeDishValues({ key, name: key }),
);

const deleteDishAt = (index: number) => {
	vi.mocked(useDish).mockReturnValue(makeDish({ dish: dishes[index], index }));
	const mealDishes = makeMealDishes({ dishes });
	vi.mocked(useMealDishes).mockReturnValue(mealDishes);
	render(<DeleteDishButton />);

	fireEvent.click(screen.getByRole('button', { name: 'Delete dish' }));

	return mealDishes;
};

describe('DeleteDishButton', () => {
	it('deletes its dish at once', () => {
		const mealDishes = deleteDishAt(1);

		expect(mealDishes.deleteDish).toHaveBeenCalledWith('rice');
	});

	it('moves the cursor to the next dish, before its own row goes', () => {
		const mealDishes = deleteDishAt(1);

		expect(focusDish).toHaveBeenCalledWith('salsa');
		expect(vi.mocked(focusDish).mock.invocationCallOrder[0]).toBeLessThan(
			vi.mocked(mealDishes.deleteDish).mock.invocationCallOrder[0],
		);
	});

	it('moves the cursor to the previous dish when its dish was the last', () => {
		deleteDishAt(2);

		expect(focusDish).toHaveBeenCalledWith('rice');
	});
});
