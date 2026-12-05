import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { makeKnownDay, makeUnknownDay } from '#builders/viewerDay';
import { useToday } from '@/_hooks';

import { useMealDatePickerProps } from './useMealDatePickerProps';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'#calendar/_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);

describe('useMealDatePickerProps', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useToday).mockReturnValue(
			makeKnownDay(DateTime.fromISO('2026-11-28')),
		);
	});

	it("names the picker by its title, selects the meal's date and says a meal joins any already there", () => {
		const { result } = renderHook(() =>
			useMealDatePickerProps('Move to', '2026-11-29'),
		);

		expect(result.current).toMatchObject({
			title: 'Move to',
			value: '2026-11-29',
			hint: 'Dots mark days that already have meals. This one will be added alongside them.',
		});
	});

	it("works out the shortcut cards from the meal's date", () => {
		const { result } = renderHook(() =>
			useMealDatePickerProps('Move to', '2026-11-29'),
		);

		expect(result.current.shortcuts).toEqual([
			{ label: 'Next day', date: '2026-11-30' },
			{ label: 'Week later', date: '2026-12-06' },
		]);
	});

	it("shows no cards until the viewer's day is known", () => {
		vi.mocked(useToday).mockReturnValue(
			makeUnknownDay(DateTime.fromISO('2026-11-28')),
		);

		const { result } = renderHook(() =>
			useMealDatePickerProps('Move to', '2026-11-29'),
		);

		expect(result.current.shortcuts).toEqual([]);
	});
});
