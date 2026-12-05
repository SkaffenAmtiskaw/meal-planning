import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { Box } from '@mantine/core';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useReorderMeal } from '#calendar/_components/_hooks/useReorderMeal/useReorderMeal';
import { PhoneMealCardActions } from '#calendar/_components/PhoneMealCardActions/PhoneMealCardActions';
import { ReorderMealMenuItems } from '#calendar/_components/ReorderMealMenuItems/ReorderMealMenuItems';

import { PhoneListMealCard } from './PhoneListMealCard';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('#calendar/_components/_hooks/useReorderMeal/useReorderMeal', () => ({
	useReorderMeal: vi.fn(),
}));

vi.mock('#calendar/_components/MealCard/MealCard', () => ({
	MealCard: vi.fn(({ footerActions }: { footerActions: ReactNode }) => (
		<div>{footerActions}</div>
	)),
}));

vi.mock(
	'#calendar/_components/PhoneMealCardActions/PhoneMealCardActions',
	() => ({
		PhoneMealCardActions: vi.fn(({ menuItems }: { menuItems: ReactNode }) => (
			<div>{menuItems}</div>
		)),
	}),
);

vi.mock(
	'#calendar/_components/ReorderMealMenuItems/ReorderMealMenuItems',
	() => ({ ReorderMealMenuItems: vi.fn(() => null) }),
);

const meal = makeCalendarMeal({ name: 'Dinner - Meatless' });
const neighbours = { before: makeCalendarMeal({ name: 'Lunch' }) };

const renderCard = () =>
	render(
		<PhoneListMealCard
			meal={meal}
			plannerId="planner-1"
			neighbours={neighbours}
		/>,
	);

describe('PhoneListMealCard', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useReorderMeal).mockReturnValue({
			reorder: vi.fn(),
			reordering: false,
		});
	});

	it('moves the meal when Move up or Move down is chosen', () => {
		const reorder = vi.fn();
		vi.mocked(useReorderMeal).mockReturnValue({ reorder, reordering: false });

		renderCard();

		expect(useReorderMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			neighbours,
		});
		expect(vi.mocked(ReorderMealMenuItems).mock.lastCall?.[0].onReorder).toBe(
			reorder,
		);
	});

	it('dims the card, marks it busy and turns its buttons off while the move saves', () => {
		vi.mocked(useReorderMeal).mockReturnValue({
			reorder: vi.fn(),
			reordering: true,
		});

		renderCard();

		expect(vi.mocked(Box).mock.lastCall?.[0]).toMatchObject({
			opacity: 0.5,
			'aria-busy': true,
		});
		expect(vi.mocked(PhoneMealCardActions).mock.lastCall?.[0].disabled).toBe(
			true,
		);
	});

	it('shows the card in full, with its buttons on, when no move is saving', () => {
		renderCard();

		expect(vi.mocked(Box).mock.lastCall?.[0]).toMatchObject({
			opacity: 1,
			'aria-busy': undefined,
		});
		expect(vi.mocked(PhoneMealCardActions).mock.lastCall?.[0].disabled).toBe(
			false,
		);
	});
});
