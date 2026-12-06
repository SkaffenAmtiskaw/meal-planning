import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { makeKnownDay, makeUnknownDay } from '#builders/viewerDay';
import { useGoToDate } from '#calendar/_components/_hooks/useGoToDate/useGoToDate';
import { useToday } from '@/_hooks';

import { CalendarTodayButton } from './CalendarTodayButton';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'#calendar/_components/_hooks/useGoToDate/useGoToDate',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useGoToDate'
		),
);

const today = DateTime.local(2026, 12, 5);
const goToDate = vi.fn();

describe('CalendarTodayButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useGoToDate).mockReturnValue(goToDate);
		vi.mocked(useToday).mockReturnValue(makeKnownDay(today));
	});

	it('goes to today when clicked', () => {
		render(<CalendarTodayButton />);

		fireEvent.click(screen.getByRole('button', { name: 'Today' }));

		expect(goToDate).toHaveBeenCalledExactlyOnceWith(today);
	});

	it("does nothing while the viewer's day is unknown", () => {
		vi.mocked(useToday).mockReturnValue(makeUnknownDay(today));
		render(<CalendarTodayButton />);

		fireEvent.click(screen.getByRole('button', { name: 'Today' }));

		expect(goToDate).not.toHaveBeenCalled();
	});

	it('spreads extra props onto the button', () => {
		render(<CalendarTodayButton data-testid="today-button" />);

		expect(screen.getByTestId('today-button')).toBeDefined();
	});
});
