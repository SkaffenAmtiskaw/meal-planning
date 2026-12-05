import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { ReorderMealMenuItems } from '#calendar/_components/ReorderMealMenuItems/ReorderMealMenuItems';

import { PhoneListMealCard } from './PhoneListMealCard';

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

describe('PhoneListMealCard', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('moves nothing yet when Move up or Move down is chosen', () => {
		render(
			<PhoneListMealCard
				meal={makeCalendarMeal({ name: 'Dinner - Meatless' })}
				plannerId="planner-1"
				neighbours={{}}
			/>,
		);

		const onReorder =
			vi.mocked(ReorderMealMenuItems).mock.lastCall?.[0].onReorder;
		expect(onReorder?.('up')).toBeUndefined();
	});
});
