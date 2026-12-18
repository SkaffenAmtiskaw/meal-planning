import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { DateTime } from 'luxon';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { ListDayHeading } from '#calendar/_components/ListDayHeading/ListDayHeading';
import { PhoneMealCard } from '#calendar/_components/PhoneMealCard/PhoneMealCard';
import { useDayMeals } from '#calendar/_hooks/useCalendarMeals';
import { useTodayOrThrow } from '@/_hooks';

import { PhoneDayLabel } from './PhoneDayLabel';
import { PhoneDaySection } from './PhoneDaySection';

import type { CalendarMeal } from '../../Calendar';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'#calendar/_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);

vi.mock('#calendar/_components/ListDayHeading/ListDayHeading', () => ({
	ListDayHeading: vi.fn(({ children }: { children: ReactNode }) => (
		<div>{children}</div>
	)),
}));

vi.mock('#calendar/_components/PhoneMealCard/PhoneMealCard', () => ({
	PhoneMealCard: vi.fn(({ meal }: { meal: CalendarMeal }) => (
		<div data-testid="meal-card" data-meal-id={meal.id} />
	)),
}));

vi.mock('./PhoneDayLabel', () => ({
	PhoneDayLabel: vi.fn(() => <span data-testid="day-label" />),
}));

vi.mock('./AddMealForDayButton', () => ({
	AddMealForDayButton: vi.fn(() => <button type="button" />),
}));

const date = DateTime.local(2026, 11, 21);

function createMeal(id: string): CalendarMeal {
	return makeCalendarMeal({ id, date: '2026-11-21', name: `Meal ${id}` });
}

describe('PhoneDaySection', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useTodayOrThrow).mockReturnValue(date);
	});

	it("shows the day's meals", () => {
		vi.mocked(useDayMeals).mockReturnValueOnce([
			createMeal('a'),
			createMeal('b'),
		]);

		render(<PhoneDaySection date={date} plannerId="p1" />);

		expect(
			screen
				.getAllByTestId('meal-card')
				.map((card) => card.getAttribute('data-meal-id')),
		).toEqual(['a', 'b']);
		expect(screen.queryByText('No meals planned')).toBeNull();
	});

	it('gives each card the meals on either side of it', () => {
		const [a, b, c] = [createMeal('a'), createMeal('b'), createMeal('c')];
		vi.mocked(useDayMeals).mockReturnValueOnce([a, b, c]);

		render(<PhoneDaySection date={date} plannerId="p1" />);

		expect(
			vi
				.mocked(PhoneMealCard)
				.mock.calls.map(([props]) => [props.meal.id, props.neighbours]),
		).toEqual([
			['a', { before: undefined, after: b }],
			['b', { before: a, after: c }],
			['c', { before: b, after: undefined }],
		]);
	});

	it('says so when the day has no meals', () => {
		render(<PhoneDaySection date={date} plannerId="p1" />);

		expect(screen.getByText('No meals planned')).toBeDefined();
		expect(screen.queryByTestId('meal-card')).toBeNull();
	});

	it('marks the heading and the label as today on today', () => {
		render(<PhoneDaySection date={date} plannerId="p1" />);

		expect(vi.mocked(ListDayHeading).mock.lastCall?.[0].isToday).toBe(true);
		expect(vi.mocked(PhoneDayLabel).mock.lastCall?.[0].isToday).toBe(true);
	});

	it('does not mark any other day as today', () => {
		vi.mocked(useTodayOrThrow).mockReturnValue(date.plus({ days: 1 }));

		render(<PhoneDaySection date={date} plannerId="p1" />);

		expect(vi.mocked(ListDayHeading).mock.lastCall?.[0].isToday).toBe(false);
		expect(vi.mocked(PhoneDayLabel).mock.lastCall?.[0].isToday).toBe(false);
	});
});
