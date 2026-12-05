import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { makeKnownDay } from '#builders/viewerDay';
import { useListFocusTargets } from '#calendar/_components/_hooks/useListFocusTargets/useListFocusTargets';
import {
	type CalendarMeal,
	useCalendarContext,
} from '#calendar/_components/Calendar';
import { PhoneMealCard } from '#calendar/_components/PhoneMealCard/PhoneMealCard';
import { useDayMeals } from '#calendar/_hooks/useCalendarMeals';
import { useToday } from '@/_hooks';

import { MobileAgenda } from './MobileAgenda';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('#calendar/_components/Calendar', async () => ({
	useCalendarContext: vi.fn(),
}));
vi.mock(
	'#calendar/_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);
vi.mock(
	'#calendar/_components/_hooks/useListFocusTargets/useListFocusTargets',
	() => ({
		useListFocusTargets: vi.fn(),
	}),
);
vi.mock('#calendar/_components/PhoneMealCard/PhoneMealCard', () => ({
	PhoneMealCard: vi.fn(() => <div data-testid="meal-card" />),
}));

interface RenderOptions {
	selectedDate?: DateTime;
	meals?: CalendarMeal[];
}

function renderAgenda({
	selectedDate = DateTime.local(2024, 3, 15),
	meals = [],
}: RenderOptions = {}) {
	vi.mocked(useDayMeals).mockReturnValue(meals);
	vi.mocked(useCalendarContext).mockReturnValue({
		selectedDate,
		viewType: 'month',
		jump: null,
		setSelectedDate: vi.fn(),
		setViewType: vi.fn(),
		navigateToDate: vi.fn(),
		goToToday: vi.fn(),
		goToPrevious: vi.fn(),
		goToNext: vi.fn(),
	} as ReturnType<typeof useCalendarContext>);

	return render(<MobileAgenda plannerId="planner-1" />);
}

describe('MobileAgenda', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('renders the long-form date in the header', () => {
		renderAgenda({ selectedDate: DateTime.local(2024, 3, 15) });

		expect(screen.getByText('Friday, March 15')).toBeDefined();
	});

	it('prefixes the header with "Today · " when the selected date is today', () => {
		const today = DateTime.local(2024, 3, 15);

		vi.mocked(useToday).mockReturnValue(makeKnownDay(today));
		renderAgenda({ selectedDate: today });

		expect(screen.getByText('Today · Friday, March 15')).toBeDefined();
	});

	it('does not prefix the header when the selected date is not today', () => {
		const today = DateTime.local(2024, 3, 15);
		const selectedDate = DateTime.local(2024, 3, 16);

		vi.mocked(useToday).mockReturnValue(makeKnownDay(today));
		renderAgenda({ selectedDate });

		expect(screen.queryByText('Today · Saturday, March 16')).toBeNull();
		expect(screen.getByText('Saturday, March 16')).toBeDefined();
	});

	it('renders the singular meal count', () => {
		const meals = [
			makeCalendarMeal({ id: '1', date: '2024-03-15', name: 'Meal 1' }),
		];

		renderAgenda({ selectedDate: DateTime.local(2024, 3, 15), meals });

		expect(screen.getByText('1 MEAL')).toBeDefined();
	});

	it('renders the plural meal count', () => {
		const meals = [
			makeCalendarMeal({ id: '1', date: '2024-03-15', name: 'Meal 1' }),
			makeCalendarMeal({ id: '2', date: '2024-03-15', name: 'Meal 2' }),
		];

		renderAgenda({ selectedDate: DateTime.local(2024, 3, 15), meals });

		expect(screen.getByText('2 MEALS')).toBeDefined();
	});

	it('renders a PhoneMealCard for each meal, with the meals on either side of it', () => {
		const lunch = makeCalendarMeal({ id: '1', name: 'Lunch' });
		const dinner = makeCalendarMeal({ id: '2', name: 'Dinner - Meatless' });

		renderAgenda({ meals: [lunch, dinner] });

		expect(
			vi
				.mocked(PhoneMealCard)
				.mock.calls.map(([props]) => [
					props.meal.id,
					props.plannerId,
					props.neighbours,
				]),
		).toEqual([
			['1', 'planner-1', { before: undefined, after: dinner }],
			['2', 'planner-1', { before: lunch, after: undefined }],
		]);
	});

	it("reads the selected day's meals", () => {
		const selectedDate = DateTime.local(2024, 3, 15);

		renderAgenda({ selectedDate });

		expect(useDayMeals).toHaveBeenCalledWith(selectedDate);
	});

	it('renders the empty placeholder when the selected day has no meals', () => {
		renderAgenda({ selectedDate: DateTime.local(2024, 3, 15) });

		expect(screen.getByText('Nothing planned yet')).toBeDefined();
	});

	it('adds aria-live="polite" to the header date', () => {
		renderAgenda({ selectedDate: DateTime.local(2024, 3, 15) });

		const dateText = screen.getByText('Friday, March 15');

		expect(dateText.getAttribute('aria-live')).toBe('polite');
	});

	it('lets code outside the agenda send focus to a meal or the day in it', () => {
		renderAgenda({ meals: [makeCalendarMeal({ id: '1' })] });

		const region = vi.mocked(useListFocusTargets).mock.lastCall?.[0].current;
		expect(region).toBe(screen.getByTestId('scroll-area'));
		expect(region?.contains(screen.getByTestId('meal-card'))).toBe(true);
	});

	it('marks the heading as the selected day, so focus can land on it', () => {
		renderAgenda({ selectedDate: DateTime.local(2024, 3, 15) });

		const heading = screen.getByText('Friday, March 15');

		expect(heading.getAttribute('data-day')).toBe('2024-03-15');
		expect(heading.getAttribute('tabindex')).toBe('-1');
	});

	it('resets scroll to top when the selected date changes', () => {
		const scrollTo = vi.fn();
		const originalScrollTo = Element.prototype.scrollTo;

		try {
			Element.prototype.scrollTo = scrollTo;

			const { rerender } = renderAgenda({
				selectedDate: DateTime.local(2024, 3, 15),
			});

			scrollTo.mockClear();

			vi.mocked(useCalendarContext).mockReturnValue({
				selectedDate: DateTime.local(2024, 3, 16),
				viewType: 'month',
				jump: null,
				setSelectedDate: vi.fn(),
				setViewType: vi.fn(),
				navigateToDate: vi.fn(),
				goToToday: vi.fn(),
				goToPrevious: vi.fn(),
				goToNext: vi.fn(),
			} as ReturnType<typeof useCalendarContext>);

			rerender(<MobileAgenda plannerId="planner-1" />);

			expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
		} finally {
			Element.prototype.scrollTo = originalScrollTo;
		}
	});
});
