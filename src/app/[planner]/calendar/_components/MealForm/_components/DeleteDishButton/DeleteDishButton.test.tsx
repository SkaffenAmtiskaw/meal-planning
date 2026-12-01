import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useMealDishes } from '#calendar/_components/_hooks/useMealForm';
import { makeDish, makeDishValues, makeMealDishes } from '#fixtures/dish';

import { DeleteDishButton } from './DeleteDishButton';

import { useDish } from '../../_hooks/useDish';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock(
	'../../_hooks/useDish',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_hooks/useDish'
		),
);

describe('DeleteDishButton', () => {
	it('deletes its dish at once', () => {
		vi.mocked(useDish).mockReturnValue(
			makeDish({ dish: makeDishValues({ key: 'soup', name: 'Soup' }) }),
		);
		const mealDishes = makeMealDishes();
		vi.mocked(useMealDishes).mockReturnValue(mealDishes);
		render(<DeleteDishButton />);

		fireEvent.click(screen.getByRole('button', { name: 'Delete dish' }));

		expect(mealDishes.deleteDish).toHaveBeenCalledWith('soup');
	});
});
