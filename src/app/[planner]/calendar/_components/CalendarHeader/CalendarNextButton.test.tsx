import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';

import { CalendarNextButton } from './CalendarNextButton';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'#calendar/_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

describe('CalendarNextButton', () => {
	it('moves the calendar ahead a period when clicked', () => {
		const goToNext = vi.fn();
		vi.mocked(useCalendarContext).mockReturnValue({
			goToNext,
		} as Partial<CalendarContextValue> as CalendarContextValue);
		render(<CalendarNextButton />);

		fireEvent.click(screen.getByRole('button', { name: 'Next' }));

		expect(goToNext).toHaveBeenCalled();
	});
});
