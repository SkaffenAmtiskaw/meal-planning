import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useOpenAddMealOnDay } from '#calendar/_hooks/useCalendarModal';
import { useCanWrite } from '@/app/[planner]/_components';

import { AddMealForDayButton } from './AddMealForDayButton';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

vi.mock(
	'#calendar/_hooks/useCalendarModal',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarModal'),
);

const date = DateTime.local(2026, 11, 21);

describe('AddMealForDayButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('opens Add Meal on its day when clicked', () => {
		const openAddMeal = vi.fn();
		vi.mocked(useOpenAddMealOnDay).mockReturnValueOnce(openAddMeal);

		render(<AddMealForDayButton date={date} />);

		fireEvent.click(
			screen.getByRole('button', {
				name: 'Add meal for Saturday, November 21',
			}),
		);

		expect(useOpenAddMealOnDay).toHaveBeenCalledWith(date);
		expect(openAddMeal).toHaveBeenCalledTimes(1);
	});

	it('does not render for read-only users', () => {
		vi.mocked(useCanWrite).mockReturnValueOnce(false);

		render(<AddMealForDayButton date={date} />);

		expect(screen.queryByRole('button')).toBeNull();
	});
});
