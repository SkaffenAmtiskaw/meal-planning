import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { makeUnknownDay } from '#builders/viewerDay';
import { useToday } from '@/_hooks';
import { TAG_COLORS } from '@/_theme/colors';

import { PhoneMonthView } from './PhoneMonthView';

import { useCalendarMeals } from '../../_hooks/useCalendarMeals';
import { MobileMonthGrid } from '../Calendar/MobileMonthGrid/MobileMonthGrid';
import type { MobileMonthGridMeal } from '../Calendar/MobileMonthGrid/types';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));

vi.mock(
	'../../_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);

vi.mock('../Calendar/MobileMonthGrid/MobileMonthGrid', async () => ({
	MobileMonthGrid: vi.fn(({ meals }: { meals?: MobileMonthGridMeal[] }) => (
		<div data-testid="mobile-month-grid">
			{(meals ?? []).map((meal) => (
				<span
					key={meal.id}
					data-testid="mobile-month-grid-meal"
					data-date={meal.date}
					data-color={meal.color}
				>
					{meal.date}
				</span>
			))}
		</div>
	)),
}));

vi.mock('./_components/MobileAgenda/MobileAgenda', async () => ({
	MobileAgenda: vi.fn(() => <div data-testid="mobile-agenda" />),
}));

vi.mock('../AddMealButton/MobileAddMealButton', () => ({
	MobileAddMealButton: vi.fn(() => (
		<div data-testid="mobile-add-meal-button" />
	)),
}));

const mockMobileMonthGrid = vi.mocked(MobileMonthGrid);
const mockUseCalendarMeals = vi.mocked(useCalendarMeals);

const defaultProps = {
	plannerId: 'planner-1',
};

const calendarMeals = [
	makeCalendarMeal({
		id: 'meal-1',
		date: '2024-06-15',
		name: 'Breakfast Bowl',
		color: 'honey',
	}),
	makeCalendarMeal({
		id: 'meal-2',
		date: '2024-06-16',
		name: 'Grilled Salmon',
		color: 'sageMist',
	}),
];

const renderView = () => render(<PhoneMonthView {...defaultProps} />);

describe('PhoneMonthView', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		mockUseCalendarMeals.mockReturnValue(calendarMeals);
	});

	it('gives MobileMonthGrid one dot per meal, on its date and in its border colour', () => {
		renderView();

		const calls = mockMobileMonthGrid.mock.calls;
		expect(calls[calls.length - 1][0].meals).toEqual([
			{ id: 'meal-1', date: '2024-06-15', color: TAG_COLORS.honey.border },
			{ id: 'meal-2', date: '2024-06-16', color: TAG_COLORS.sageMist.border },
		]);
	});

	it('shows the agenda’s skeleton while the day is unknown', () => {
		vi.mocked(useToday).mockReturnValue(
			makeUnknownDay(DateTime.local(2024, 6, 15)),
		);

		renderView();

		expect(screen.getByTestId('mobile-agenda-skeleton')).toBeDefined();
		expect(screen.queryByTestId('mobile-agenda')).toBeNull();
	});

	it('shows the agenda once the day is known', () => {
		renderView();

		expect(screen.getByTestId('mobile-agenda')).toBeDefined();
		expect(screen.queryByTestId('mobile-agenda-skeleton')).toBeNull();
	});
});
