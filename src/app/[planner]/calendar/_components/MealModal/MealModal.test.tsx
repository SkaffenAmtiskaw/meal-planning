import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { ModalShell } from '@/_components';

import { MealModal } from './MealModal';

import { useCalendarMeals } from '../../_hooks/useCalendarMeals';
import { MealReadView } from './_components/MealReadView/MealReadView';

vi.mock('@/_components', () => ({
	ModalShell: vi.fn(({ children }: { children: ReactNode }) => children),
}));
vi.mock('./_components/MealReadView/MealReadView', () => ({
	MealReadView: vi.fn(() => null),
}));
vi.mock(
	'../../_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);

const meal: CalendarMeal = {
	id: 'meal-1',
	date: '2026-11-29',
	name: 'Dinner',
	borderColor: '#000',
	dishes: [],
};

const shellProps = () => vi.mocked(ModalShell).mock.lastCall?.[0];

const renderModal = (mealId: string | null, close = vi.fn()) =>
	render(
		<MealModal
			data={mealId === null ? null : { mealId }}
			close={close}
			plannerId="planner-1"
		/>,
	);

describe('MealModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarMeals).mockReturnValue([meal]);
	});

	it('is closed and shows nothing while it has no data', () => {
		renderModal(null);

		expect(shellProps()?.opened).toBe(false);
		expect(MealReadView).not.toHaveBeenCalled();
	});

	it("opens on the meal it finds by id in the calendar's meals", () => {
		const close = vi.fn();
		renderModal('meal-1', close);

		expect(shellProps()?.opened).toBe(true);
		expect(MealReadView).toHaveBeenLastCalledWith(
			{ meal, plannerId: 'planner-1', onClose: close },
			undefined,
		);
	});

	it("stays closed when the id isn't in the calendar's meals", () => {
		renderModal('meal-missing');

		expect(shellProps()?.opened).toBe(false);
		expect(MealReadView).not.toHaveBeenCalled();
	});
});
