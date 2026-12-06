import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { DateTime } from 'luxon';

import { makeKnownDay, makeUnknownDay } from '#builders/viewerDay';
import { useGoToDate } from '#calendar/_components/_hooks/useGoToDate/useGoToDate';
import { useToday } from '@/_hooks';

import { CalendarTodayPillButton } from './CalendarTodayPillButton';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock('@/_components/PillButton', () => ({
	PillButton: vi.fn(
		({
			children,
			onClick,
			'data-testid': testId,
		}: {
			children?: ReactNode;
			onClick?: () => void;
			'data-testid'?: string;
		}) => (
			<button type="button" data-testid={testId} onClick={onClick}>
				{children}
			</button>
		),
	),
}));

vi.mock(
	'#calendar/_components/_hooks/useGoToDate/useGoToDate',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useGoToDate'
		),
);

const today = DateTime.local(2026, 12, 5);
const goToDate = vi.fn();

describe('CalendarTodayPillButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useGoToDate).mockReturnValue(goToDate);
		vi.mocked(useToday).mockReturnValue(makeKnownDay(today));
	});

	it('goes to today when clicked', () => {
		render(<CalendarTodayPillButton />);

		fireEvent.click(screen.getByRole('button', { name: 'Today' }));

		expect(goToDate).toHaveBeenCalledExactlyOnceWith(today);
	});

	it("does nothing while the viewer's day is unknown", () => {
		vi.mocked(useToday).mockReturnValue(makeUnknownDay(today));
		render(<CalendarTodayPillButton />);

		fireEvent.click(screen.getByRole('button', { name: 'Today' }));

		expect(goToDate).not.toHaveBeenCalled();
	});

	it('forwards extra props onto the button', () => {
		render(<CalendarTodayPillButton data-testid="today-button" />);

		expect(screen.getByTestId('today-button')).toBeDefined();
	});
});
