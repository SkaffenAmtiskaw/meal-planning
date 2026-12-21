import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { focusMealOrDay } from '#calendar/_components/_utils/focusMealOrDay';
import { regionFocusLookups } from '#calendar/_components/_utils/regionFocusLookups';
import { registeredView } from '#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus';

import { useAgendaFocusTargets } from './useAgendaFocusTargets';

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

vi.mock('#calendar/_components/_utils/focusMealOrDay', () => ({
	focusMealOrDay: vi.fn(),
}));

vi.mock('#calendar/_components/_utils/regionFocusLookups', () => ({
	regionFocusLookups: vi.fn(() => lookups),
}));

const lookups = { focusMealTarget: vi.fn(), focusDay: vi.fn() };
// The day whose meals the agenda lists.
const selectedDate = DateTime.local(2026, 11, 24);

const request = {
	target: 'editButton' as const,
	mealId: 'meal-1',
	date: '2026-11-24',
	fallbackDate: '2026-11-23',
};

describe('useAgendaFocusTargets', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("answers a request in the usual order, looking in the agenda's region as it is then", () => {
		const regionRef = { current: null as HTMLElement | null };
		renderHook(() => useAgendaFocusTargets(regionRef, selectedDate));
		const agenda = document.createElement('div');
		regionRef.current = agenda;

		registeredView().focusMeal(request);

		expect(regionFocusLookups).toHaveBeenCalledWith(agenda);
		expect(focusMealOrDay).toHaveBeenCalledWith(lookups, request);
	});

	it("answers a request for a day by focusing it in the agenda's region", () => {
		const agenda = document.createElement('div');
		renderHook(() => useAgendaFocusTargets({ current: agenda }, selectedDate));

		registeredView().focusDay('2026-11-24');

		expect(regionFocusLookups).toHaveBeenCalledWith(agenda);
		expect(lookups.focusDay).toHaveBeenCalledExactlyOnceWith('2026-11-24');
	});

	it('counts only the day whose meals are listed as on screen', () => {
		renderHook(() => useAgendaFocusTargets({ current: null }, selectedDate));

		expect(registeredView().isDayOnScreen('2026-11-24')).toBe(true);
		expect(registeredView().isDayOnScreen('2026-11-25')).toBe(false);
	});

	it("focuses the listed day's heading without scrolling", () => {
		const agenda = document.createElement('div');
		renderHook(() => useAgendaFocusTargets({ current: agenda }, selectedDate));

		registeredView().focusSelectedDay();

		expect(regionFocusLookups).toHaveBeenCalledWith(agenda, {
			preventScroll: true,
		});
		expect(lookups.focusDay).toHaveBeenCalledExactlyOnceWith('2026-11-24');
	});
});
