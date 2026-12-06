import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { makeKnownDay } from '#builders/viewerDay';
import { useRegisterScrollToDay } from '#calendar/_components/_hooks/useScrollToDay';
import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';
import { type ScrollToItem, useScrollToItem, useToday } from '@/_hooks';

import { ScrollingDayList } from './ScrollingDayList';

import { useListRange } from './_hooks/useListRange/useListRange';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'#calendar/_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

vi.mock('./_hooks/useListRange/useListRange', () => ({
	useListRange: vi.fn(),
}));

vi.mock('./_hooks/useOpenOnDay/useOpenOnDay', () => ({
	useOpenOnDay: vi.fn(),
}));

vi.mock('./_hooks/useTopDaySelection/useTopDaySelection', () => ({
	useTopDaySelection: vi.fn(),
}));

vi.mock(
	'#calendar/_components/_hooks/useScrollToDay',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useScrollToDay'
		),
);

vi.mock(
	'#calendar/_components/_hooks/useListFocusTargets/useListFocusTargets',
	() => ({
		useListFocusTargets: vi.fn(),
	}),
);

const today = DateTime.local(2024, 6, 15);
const selectedDate = DateTime.local(2024, 10, 15);
const days = [14, 15, 16].map((day) => DateTime.local(2024, 10, day));
const itemRef = vi.fn((key: string) => Object.assign(vi.fn(), { key }));
const scrollTo = vi.fn<ScrollToItem<string>['scrollTo']>();
const isLoaded = vi.fn(() => true);
const restartAround = vi.fn();

describe('ScrollingDayList', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useToday).mockReturnValue(makeKnownDay(today));
		vi.mocked(useCalendarContext).mockReturnValue({
			selectedDate,
		} as Partial<CalendarContextValue> as CalendarContextValue);
		vi.mocked(useListRange).mockReturnValue({
			days,
			isLoaded,
			restartAround,
		});
		vi.mocked(useScrollToItem<string>).mockReturnValue({
			itemRef,
			scrollTo,
			items: { current: new Map() },
		});
	});

	it("registers the list's range, and scrolls to a day by its ISO date", () => {
		render(<ScrollingDayList renderDay={() => null} />);

		const list = vi.mocked(useRegisterScrollToDay).mock.lastCall?.[0];
		expect(list?.isLoaded).toBe(isLoaded);
		expect(list?.restartAround).toBe(restartAround);
		list?.scrollTo(days[2] as DateTime, 'smooth');
		expect(scrollTo).toHaveBeenCalledWith('2024-10-16', 'smooth');
	});

	it('draws each day of the range around the selected day as a list item', () => {
		render(<ScrollingDayList renderDay={({ date }) => date.toISODate()} />);

		expect(useListRange).toHaveBeenCalledWith(selectedDate);
		expect(
			screen.getAllByRole('listitem').map((item) => item.textContent),
		).toEqual(['2024-10-14', '2024-10-15', '2024-10-16']);
	});

	it("hands each day the scroll ref for its ISO date, its date and today's date", () => {
		const renderDay = vi.fn(() => null);

		render(<ScrollingDayList renderDay={renderDay} />);

		expect(renderDay).toHaveBeenCalledWith({
			ref: expect.objectContaining({ key: '2024-10-15' }),
			date: days[1],
			today,
		});
	});
});
