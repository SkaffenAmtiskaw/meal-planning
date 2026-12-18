import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { makeUnknownDay } from '#builders/viewerDay';
import { useToday } from '@/_hooks';
import { useCanWrite } from '@/app/[planner]/_components';

import { MobileAddMealButton } from './MobileAddMealButton';

import { useCalendarContext } from '../Calendar';
import {
	useCalendarModal,
	useOpenAddMealOnDay,
} from '../../_hooks/useCalendarModal';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

vi.mock(
	'../Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

vi.mock(
	'../../_hooks/useCalendarModal',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarModal'),
);

describe('MobileAddMealButton', () => {
	const selectedDate = DateTime.local(2024, 6, 15);

	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(useCalendarContext).mockReturnValue({
			selectedDate,
		} as ReturnType<typeof useCalendarContext>);
	});

	afterEach(() => {
		vi.resetAllMocks();
	});

	it('renders an ember Add Meal FAB named for the selected date', () => {
		render(<MobileAddMealButton />);

		expect(
			screen.getByRole('button', { name: 'Add meal for Saturday, June 15' }),
		).toBeDefined();
		expect(screen.getByText('Add Meal')).toBeDefined();
	});

	it("is disabled, with no date in its name, until the viewer's day is known", () => {
		vi.mocked(useToday).mockReturnValue(makeUnknownDay(selectedDate));

		render(<MobileAddMealButton />);

		const button = screen.getByRole('button', { name: 'Add Meal' });
		expect(button.hasAttribute('disabled')).toBe(true);
	});

	it('opens Add Meal on the selected day when clicked', () => {
		const openAddMeal = vi.fn();
		vi.mocked(useOpenAddMealOnDay).mockReturnValueOnce(openAddMeal);

		render(<MobileAddMealButton />);

		fireEvent.click(screen.getByTestId('mobile-add-meal-button'));

		expect(useOpenAddMealOnDay).toHaveBeenCalledWith(selectedDate);
		expect(openAddMeal).toHaveBeenCalledTimes(1);
	});

	it('does not render for read-only users', () => {
		vi.mocked(useCanWrite).mockReturnValue(false);

		render(<MobileAddMealButton />);

		expect(screen.queryByTestId('mobile-add-meal-button')).toBeNull();
	});

	it('does not render while a modal is open', () => {
		vi.mocked(useCalendarModal).mockReturnValue({
			open: vi.fn(),
			state: { type: 'add_meal', data: { initialDate: '2024-06-15' } },
			close: vi.fn(),
		} as ReturnType<typeof useCalendarModal>);

		render(<MobileAddMealButton />);

		expect(screen.queryByTestId('mobile-add-meal-button')).toBeNull();
	});
});
