import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { makeDishValues, makeMealDishes } from '#builders/dish';
import { useMealDishes } from '#calendar/_components/_hooks/useMealForm';
import { DishesHeading } from '#calendar/_components/DishesHeading/DishesHeading';
import { useIsMobile } from '@/_hooks';

import { DishList } from './DishList';

import { Dish } from './_components/Dish/Dish';
import { DishProvider } from './_hooks/useDish';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock(
	'./_hooks/useDish',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_components/DishList/_hooks/useDish'
		),
);
vi.mock('#calendar/_components/DishesHeading/DishesHeading', () => ({
	DishesHeading: vi.fn(() => null),
}));
vi.mock('./_components/Dish/Dish', () => ({
	Dish: vi.fn(() => null),
}));

const soup = makeDishValues({ key: 'a', name: 'Soup' });
const bread = makeDishValues({ key: 'b', name: 'Bread' });

const onAddDish = vi.fn();

const withDishes = (dishes = [soup], dishCount = dishes.length) =>
	vi
		.mocked(useMealDishes)
		.mockReturnValue(makeMealDishes({ dishes, dishCount }));

const dishProps = (index: number) => vi.mocked(Dish).mock.calls[index][0];

describe('DishList', () => {
	it('adds a dish from Add dish', () => {
		withDishes();
		render(<DishList onAddDish={onAddDish} />);

		fireEvent.click(screen.getByRole('button', { name: 'Add dish' }));

		expect(onAddDish).toHaveBeenCalledTimes(1);
	});

	it('gives each dish its own values and its place in the list', () => {
		vi.mocked(DishProvider).mockClear();
		withDishes([soup, bread]);
		render(<DishList onAddDish={onAddDish} />);

		expect(
			vi
				.mocked(DishProvider)
				.mock.calls.map(([{ dish, index }]) => ({ dish, index })),
		).toEqual([
			{ dish: soup, index: 0 },
			{ dish: bread, index: 1 },
		]);
	});

	it('lets a dish be deleted only while there is more than one', () => {
		vi.mocked(Dish).mockClear();
		withDishes([soup]);
		render(<DishList onAddDish={onAddDish} />);
		expect(dishProps(0).canDelete).toBe(false);

		vi.mocked(Dish).mockClear();
		withDishes([soup, bread]);
		render(<DishList onAddDish={onAddDish} />);
		expect(dishProps(0).canDelete).toBe(true);
	});

	it.each([
		{ device: 'a phone', isMobile: true, justify: 'space-between' },
		{ device: 'desktop', isMobile: false, justify: 'flex-start' },
	])('places the count for $device', ({ isMobile, justify }) => {
		vi.mocked(useIsMobile).mockReturnValueOnce(isMobile);
		withDishes();
		render(<DishList onAddDish={onAddDish} />);

		expect(vi.mocked(DishesHeading)).toHaveBeenLastCalledWith(
			expect.objectContaining({ justify }),
			undefined,
		);
	});

	it('shows the count of dishes that will be saved', () => {
		withDishes([soup, bread], 1);
		render(<DishList onAddDish={onAddDish} />);

		expect(vi.mocked(DishesHeading)).toHaveBeenLastCalledWith(
			expect.objectContaining({ count: 1 }),
			undefined,
		);
	});
});
