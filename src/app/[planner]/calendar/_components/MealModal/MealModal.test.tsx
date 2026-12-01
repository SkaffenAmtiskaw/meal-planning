import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { ModalShell } from '@/_components';

import { MealModal } from './MealModal';

import { useCalendarMeals } from '../../_hooks/useCalendarMeals';
import { MealReadView } from './_components/MealReadView/MealReadView';
import { useMealCloseFocus } from './_hooks/useMealCloseFocus/useMealCloseFocus';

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
vi.mock('./_hooks/useMealCloseFocus/useMealCloseFocus', () => ({
	useMealCloseFocus: vi.fn(() => ({
		handleClose: vi.fn(),
		onExitTransitionEnd: vi.fn(),
	})),
}));

const meal = makeCalendarMeal({ id: 'meal-1', date: '2026-11-29' });

const shellProps = () => vi.mocked(ModalShell).mock.lastCall?.[0];

const renderModal = (mealId: string | null) =>
	render(
		<MealModal
			data={mealId === null ? null : { mealId }}
			close={vi.fn()}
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
		renderModal('meal-1');

		expect(shellProps()?.opened).toBe(true);
		expect(MealReadView).toHaveBeenLastCalledWith(
			expect.objectContaining({ meal, plannerId: 'planner-1' }),
			undefined,
		);
		expect(useMealCloseFocus).toHaveBeenLastCalledWith(
			meal,
			expect.any(Function),
		);
	});

	it("stays closed when the id isn't in the calendar's meals", () => {
		renderModal('meal-missing');

		expect(shellProps()?.opened).toBe(false);
		expect(MealReadView).not.toHaveBeenCalled();
		expect(useMealCloseFocus).toHaveBeenLastCalledWith(
			null,
			expect.any(Function),
		);
	});

	it("turns off Mantine's focus return, which aims at the card that opened it", () => {
		renderModal('meal-1');

		expect(shellProps()?.returnFocus).toBe(false);
	});
});
