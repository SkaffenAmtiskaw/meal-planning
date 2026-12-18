import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { DateTime } from 'luxon';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useDayMeals } from '#calendar/_hooks/useCalendarMeals';
import { useTodayOrThrow } from '@/_hooks';

import { DayRow } from './DayRow';

import type { CalendarMeal } from '../../Calendar';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'#calendar/_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);

vi.mock('#calendar/_components/ListDayHeading/ListDayHeading', () => ({
	ListDayHeading: vi.fn(
		({ isToday, children }: { isToday: boolean; children: ReactNode }) => (
			<div data-testid="day-heading" data-today={String(isToday)}>
				{children}
			</div>
		),
	),
}));

vi.mock('./ListMealCard', () => ({
	ListMealCard: vi.fn(({ meal }: { meal: CalendarMeal }) => (
		<div data-testid="meal-card" data-meal-id={meal.id} />
	)),
}));

vi.mock('./ListDayDate', () => ({
	ListDayDate: vi.fn(({ isToday }: { isToday: boolean }) => (
		<span data-testid="day-date" data-today={String(isToday)} />
	)),
}));

vi.mock('./ListDayGutter', () => ({
	ListDayGutter: vi.fn(
		({
			heading,
			addMealButton,
		}: {
			heading: ReactNode;
			addMealButton?: ReactNode;
		}) => (
			<div>
				{heading}
				{addMealButton}
			</div>
		),
	),
}));

vi.mock('./AddMealGutterButton', () => ({
	AddMealGutterButton: vi.fn(() => null),
}));

vi.mock('./AddMealRow', () => ({
	AddMealRow: vi.fn(() => <div data-testid="add-meal-row" />),
}));

const date = DateTime.local(2024, 6, 15);
const otherDay = DateTime.local(2024, 6, 10);

function createMeal(id: string): CalendarMeal {
	return makeCalendarMeal({ id, name: `Meal ${id}` });
}

function renderRow(today: DateTime = otherDay) {
	vi.mocked(useTodayOrThrow).mockReturnValue(today);
	return render(<DayRow date={date} plannerId="planner-1" />);
}

describe('DayRow', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('marks the heading and the date as today on today', () => {
		renderRow(date);

		expect(screen.getByTestId('day-heading').getAttribute('data-today')).toBe(
			'true',
		);
		expect(screen.getByTestId('day-date').getAttribute('data-today')).toBe(
			'true',
		);
	});

	it('does not mark any other day as today', () => {
		renderRow();

		expect(screen.getByTestId('day-heading').getAttribute('data-today')).toBe(
			'false',
		);
		expect(screen.getByTestId('day-date').getAttribute('data-today')).toBe(
			'false',
		);
	});

	it("reads its own day's meals", () => {
		renderRow();

		expect(useDayMeals).toHaveBeenCalledWith(date);
	});

	it("renders a card for each of the day's meals", () => {
		vi.mocked(useDayMeals).mockReturnValue([
			createMeal('meal-1'),
			createMeal('meal-2'),
		]);

		renderRow();

		const cards = screen.getAllByTestId('meal-card');
		expect(cards.map((card) => card.getAttribute('data-meal-id'))).toEqual([
			'meal-1',
			'meal-2',
		]);
	});

	it('renders no cards for a day with no meals', () => {
		renderRow();

		expect(screen.queryByTestId('meal-card')).toBeNull();
	});

	it('offers the "Add meal" button on a day with no meals', () => {
		renderRow();

		expect(screen.getByTestId('add-meal-row')).toBeDefined();
	});

	it('does not offer the "Add meal" button on a day with meals', () => {
		vi.mocked(useDayMeals).mockReturnValue([createMeal('meal-1')]);

		renderRow();

		expect(screen.queryByTestId('add-meal-row')).toBeNull();
	});
});
