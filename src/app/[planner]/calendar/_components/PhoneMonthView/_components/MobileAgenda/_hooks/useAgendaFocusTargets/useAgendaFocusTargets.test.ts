import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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
		renderHook(() => useAgendaFocusTargets(regionRef));
		const agenda = document.createElement('div');
		regionRef.current = agenda;

		registeredView().focusMeal(request);

		expect(regionFocusLookups).toHaveBeenCalledWith(agenda);
		expect(focusMealOrDay).toHaveBeenCalledWith(lookups, request);
	});

	it("answers a request for a day by focusing it in the agenda's region", () => {
		const agenda = document.createElement('div');
		renderHook(() => useAgendaFocusTargets({ current: agenda }));

		registeredView().focusDay('2026-11-24');

		expect(regionFocusLookups).toHaveBeenCalledWith(agenda);
		expect(lookups.focusDay).toHaveBeenCalledExactlyOnceWith('2026-11-24');
	});
});
