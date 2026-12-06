import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';

import { CalendarPreviousButton } from './CalendarPreviousButton';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'#calendar/_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

describe('CalendarPreviousButton', () => {
	it('moves the calendar back a period when clicked', () => {
		const goToPrevious = vi.fn();
		vi.mocked(useCalendarContext).mockReturnValue({
			goToPrevious,
		} as Partial<CalendarContextValue> as CalendarContextValue);
		render(<CalendarPreviousButton />);

		fireEvent.click(screen.getByRole('button', { name: 'Previous' }));

		expect(goToPrevious).toHaveBeenCalled();
	});
});
