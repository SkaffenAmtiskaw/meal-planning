import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useGoToDate } from '#calendar/_components/_hooks/useGoToDate/useGoToDate';
import { DatePickerPopover } from '@/_components';

import { JumpToDate } from './JumpToDate';

import { useCalendarContext } from '../Calendar/CalendarContext';
import type { CalendarContextValue } from '../Calendar/types';

vi.mock(
	'@/_components',
	async () => await import('#mocks/@/_components/DatePickerPopover'),
);

vi.mock(
	'../../_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);

vi.mock('../Calendar/CalendarContext', () => ({
	useCalendarContext: vi.fn(),
}));

vi.mock(
	'#calendar/_components/_hooks/useGoToDate/useGoToDate',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useGoToDate'
		),
);

const goToDate = vi.fn();

const popoverProps = () => vi.mocked(DatePickerPopover).mock.lastCall?.[0];

function renderJumpToDate() {
	vi.mocked(useCalendarContext).mockReturnValue({
		selectedDate: DateTime.local(2024, 6, 15),
	} as Partial<CalendarContextValue> as CalendarContextValue);
	vi.mocked(useGoToDate).mockReturnValue(goToDate);

	return render(
		<JumpToDate
			renderTrigger={({ onClick }) => (
				<button type="button" onClick={onClick}>
					Jump
				</button>
			)}
		/>,
	);
}

describe('JumpToDate', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('selects the date in view', () => {
		renderJumpToDate();

		expect(popoverProps()?.value).toBe('2024-06-15');
	});

	it('takes the calendar to the picked date', () => {
		renderJumpToDate();

		popoverProps()?.onChange('2024-07-20');

		expect(goToDate).toHaveBeenCalledTimes(1);
		expect(goToDate.mock.calls[0]?.[0].toISODate()).toBe('2024-07-20');
	});
});
