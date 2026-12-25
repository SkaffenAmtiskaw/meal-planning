import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactElement } from 'react';

import { Button, Group, SegmentedControl, Stack } from '@mantine/core';

import { DateTime } from 'luxon';

import { makeUnknownDay } from '#builders/viewerDay';
import { useToday } from '@/_hooks';

import { CalendarHeaderDesktop, CalendarHeaderMobile } from './CalendarHeader';

import { AddMealButton } from '../AddMealButton';
import { useCalendarContext } from '../Calendar/CalendarContext';
import type { CalendarContextValue, CalendarViewType } from '../Calendar/types';
import { formatWeekRange } from './_utils/formatWeekRange';

const mockSetViewType = vi.fn();

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock('@/_components', () => ({
	DateFieldTrigger: vi.fn(
		({ rightSection }: { rightSection?: React.ReactNode }) => (
			<button type="button">Date{rightSection}</button>
		),
	),
}));

// Whether the mock picker reports itself open to the trigger it renders.
let pickerOpened = false;

// Renders only the header's trigger, so the picker and its hooks stay out of the header's tests.
vi.mock('../JumpToDate', () => ({
	JumpToDate: vi.fn(
		({
			renderTrigger,
		}: {
			renderTrigger: (trigger: {
				opened: boolean;
				onClick: () => void;
			}) => ReactElement;
		}) => renderTrigger({ opened: pickerOpened, onClick: () => {} }),
	),
}));

vi.mock('./CalendarTodayButton', async () => ({
	CalendarTodayButton: vi.fn(({ size }) => (
		<button data-testid="today-button" data-size={size} aria-label="Today">
			Today
		</button>
	)),
}));

vi.mock('./CalendarTodayPillButton', async () => ({
	CalendarTodayPillButton: vi.fn(() => (
		<button data-testid="today-button" aria-label="Today">
			Today
		</button>
	)),
}));

vi.mock('./CalendarPreviousButton', async () => ({
	CalendarPreviousButton: vi.fn(({ size }) => (
		<button
			data-testid="previous-button"
			data-size={size}
			aria-label="Previous"
		>
			Previous
		</button>
	)),
}));

vi.mock('./CalendarNextButton', async () => ({
	CalendarNextButton: vi.fn(({ size }) => (
		<button data-testid="next-button" data-size={size} aria-label="Next">
			Next
		</button>
	)),
}));

vi.mock('../AddMealButton', () => ({
	AddMealButton: vi.fn(() => (
		<button data-testid="add-meal-button">Add Meal</button>
	)),
	MobileAddMealButton: vi.fn(() => (
		<button data-testid="mobile-add-meal-button">Add Meal</button>
	)),
}));

vi.mock('../Calendar/CalendarContext', () => ({
	useCalendarContext: vi.fn(),
}));

function createMockContextValue(
	overrides: Partial<CalendarContextValue> = {},
): CalendarContextValue {
	return {
		selectedDate: DateTime.local(2024, 6, 15),
		viewType: 'month',
		setSelectedDate: vi.fn(),
		setViewType: mockSetViewType,
		goToPrevious: vi.fn(),
		goToNext: vi.fn(),
		showDay: vi.fn(),
		...overrides,
	};
}

function renderDesktop({
	initialDate = DateTime.local(2024, 6, 15),
	initialView = 'month',
}: {
	initialDate?: DateTime;
	initialView?: CalendarViewType;
} = {}) {
	vi.mocked(useCalendarContext).mockReturnValue(
		createMockContextValue({
			selectedDate: initialDate,
			viewType: initialView,
		}),
	);

	return render(<CalendarHeaderDesktop />);
}

function renderMobile({
	initialDate = DateTime.local(2024, 6, 15),
	initialView = 'month',
}: {
	initialDate?: DateTime;
	initialView?: CalendarViewType;
} = {}) {
	vi.mocked(useCalendarContext).mockReturnValue(
		createMockContextValue({
			selectedDate: initialDate,
			viewType: initialView,
		}),
	);

	return render(<CalendarHeaderMobile />);
}

describe('CalendarHeader', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		pickerOpened = false;
	});

	describe('CalendarHeaderDesktop', () => {
		it('renders Today, Previous, and Next buttons in order', () => {
			renderDesktop();

			const buttons = screen.getAllByRole('button');
			expect(buttons[0].getAttribute('data-testid')).toBe('today-button');
			expect(buttons[1].getAttribute('data-testid')).toBe('previous-button');
			expect(buttons[2].getAttribute('data-testid')).toBe('next-button');
		});

		it('renders the Add Meal button', () => {
			renderDesktop();

			expect(screen.getByTestId('add-meal-button')).toBeDefined();
			expect(vi.mocked(AddMealButton)).toHaveBeenCalledWith({}, undefined);
		});

		it('renders the date label', () => {
			renderDesktop({ initialDate: DateTime.local(2024, 6, 15) });

			expect(screen.getByText('June 2024')).toBeDefined();
		});

		it('displays week range label in week view', () => {
			const initialDate = DateTime.local(2024, 6, 12);
			renderDesktop({ initialDate, initialView: 'week' });

			expect(screen.getByText(formatWeekRange(initialDate))).toBeDefined();
		});

		it('shows the label as a skeleton while today’s month is unknown', () => {
			// June 1, the first of its month.
			vi.mocked(useToday).mockReturnValue(
				makeUnknownDay(DateTime.local(2024, 6, 1)),
			);

			renderDesktop();

			expect(
				screen.getByTestId('label-skeleton').getAttribute('data-visible'),
			).toBe('true');
		});

		it('draws the month label on a week edge mid-month', () => {
			// Sunday June 16, the first of its week but not of its month.
			vi.mocked(useToday).mockReturnValue(
				makeUnknownDay(DateTime.local(2024, 6, 16)),
			);

			renderDesktop();

			expect(
				screen.getByTestId('label-skeleton').getAttribute('data-visible'),
			).toBe('false');
		});

		it('shows the week view’s label as a skeleton on a week edge mid-month', () => {
			vi.mocked(useToday).mockReturnValue(
				makeUnknownDay(DateTime.local(2024, 6, 16)),
			);

			renderDesktop({ initialView: 'week' });

			expect(
				screen.getByTestId('label-skeleton').getAttribute('data-visible'),
			).toBe('true');
		});

		it('shows the date field as a skeleton while the day is unknown', () => {
			vi.mocked(useToday).mockReturnValue(
				makeUnknownDay(DateTime.local(2024, 6, 15)),
			);

			renderDesktop();

			expect(
				screen.getByTestId('date-field-skeleton').getAttribute('data-visible'),
			).toBe('true');
		});

		it('draws the date field once the day is known', () => {
			renderDesktop();

			expect(
				screen.getByTestId('date-field-skeleton').getAttribute('data-visible'),
			).toBe('false');
		});

		it("points the date field's chevron down while its picker is closed", () => {
			const { container } = renderDesktop();

			expect(
				container.querySelector('.tabler-icon-chevron-down'),
			).not.toBeNull();
			expect(container.querySelector('.tabler-icon-chevron-up')).toBeNull();
		});

		it("points the date field's chevron up while its picker is open", () => {
			pickerOpened = true;

			const { container } = renderDesktop();

			expect(container.querySelector('.tabler-icon-chevron-up')).not.toBeNull();
			expect(container.querySelector('.tabler-icon-chevron-down')).toBeNull();
		});

		it('hides Previous and Next buttons in list view', () => {
			renderDesktop({
				initialDate: DateTime.local(2024, 6, 15),
				initialView: 'list',
			});

			expect(screen.queryByRole('button', { name: 'Previous' })).toBeNull();
			expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
			expect(screen.getByRole('button', { name: 'Today' })).toBeDefined();
		});

		it('renders a view switcher with Month, Week, and List options', () => {
			renderDesktop();

			expect(screen.getByRole('button', { name: 'Month' })).toBeDefined();
			expect(screen.getByRole('button', { name: 'Week' })).toBeDefined();
			expect(screen.getByRole('button', { name: 'List' })).toBeDefined();
		});

		it('calls setViewType when a view is selected', () => {
			renderDesktop({ initialDate: DateTime.local(2024, 6, 12) });

			fireEvent.click(screen.getByRole('button', { name: 'Week' }));

			expect(mockSetViewType).toHaveBeenCalledWith('week');
		});

		it('applies sticky positioning to the root group', () => {
			renderDesktop();

			expect(vi.mocked(Group)).toHaveBeenCalledWith(
				expect.objectContaining({
					pos: 'sticky',
					top: 0,
				}),
				undefined,
			);
		});
	});

	describe('CalendarHeaderMobile', () => {
		it('renders the sticky header root', () => {
			renderMobile();

			expect(vi.mocked(Stack)).toHaveBeenCalledWith(
				expect.objectContaining({
					pos: 'sticky',
					top: 0,
					gap: 'xs',
					p: 'md',
					bg: 'var(--mantine-color-body)',
					style: { zIndex: 'var(--mantine-z-index-app)' },
				}),
				undefined,
			);
		});

		it('renders Today, Previous, and Next buttons in month view', () => {
			renderMobile();

			expect(screen.getByRole('button', { name: 'Today' })).toBeDefined();
			expect(screen.getByRole('button', { name: 'Previous' })).toBeDefined();
			expect(screen.getByRole('button', { name: 'Next' })).toBeDefined();
		});

		it('renders Previous, month/year label, Next, and Today in order', () => {
			renderMobile({ initialDate: DateTime.local(2024, 6, 15) });

			const buttons = screen.getAllByRole('button');
			expect(buttons[0].getAttribute('data-testid')).toBe('previous-button');
			expect(buttons[1].textContent).toBe('June 2024');
			expect(buttons[2].getAttribute('data-testid')).toBe('next-button');
			expect(buttons[3].getAttribute('data-testid')).toBe('today-button');
		});

		it('lays out the header row so Today is aligned to the far right', () => {
			renderMobile();

			expect(vi.mocked(Group)).toHaveBeenCalledWith(
				expect.objectContaining({
					justify: 'space-between',
					wrap: 'nowrap',
					w: '100%',
				}),
				undefined,
			);
		});

		it('uses large touch targets for mobile navigation buttons', () => {
			renderMobile();

			expect(
				screen.getByTestId('previous-button').getAttribute('data-size'),
			).toBe('lg');
			expect(screen.getByTestId('next-button').getAttribute('data-size')).toBe(
				'lg',
			);
		});

		it('hides Previous and Next buttons in list view but keeps the month label', () => {
			renderMobile({ initialView: 'list' });

			expect(screen.queryByRole('button', { name: 'Previous' })).toBeNull();
			expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
			expect(screen.getByRole('button', { name: 'Today' })).toBeDefined();
			expect(screen.getByText('June 2024')).toBeDefined();
		});

		it('centers the month/year label within the navigation group', () => {
			renderMobile({ initialDate: DateTime.local(2024, 6, 15) });

			expect(vi.mocked(Group)).toHaveBeenCalledWith(
				expect.objectContaining({
					justify: 'center',
					gap: 'xs',
					align: 'center',
					wrap: 'nowrap',
				}),
				undefined,
			);
		});

		it('uses a compact trigger for the month/year label', () => {
			renderMobile({ initialDate: DateTime.local(2024, 6, 15) });

			expect(vi.mocked(Button)).toHaveBeenCalledWith(
				expect.objectContaining({
					variant: 'subtle',
					size: 'compact-sm',
				}),
				undefined,
			);
		});

		it('shows the label as a skeleton while today’s month is unknown', () => {
			// June 1, the first of its month.
			vi.mocked(useToday).mockReturnValue(
				makeUnknownDay(DateTime.local(2024, 6, 1)),
			);

			renderMobile();

			expect(
				screen.getByTestId('label-skeleton').getAttribute('data-visible'),
			).toBe('true');
		});

		it('draws the label while today’s month is known', () => {
			renderMobile();

			expect(
				screen.getByTestId('label-skeleton').getAttribute('data-visible'),
			).toBe('false');
		});

		it('renders a full-width Month/List segmented control', () => {
			renderMobile();

			expect(screen.getByRole('button', { name: 'Month' })).toBeDefined();
			expect(screen.getByRole('button', { name: 'List' })).toBeDefined();
			expect(screen.queryByRole('button', { name: 'Week' })).toBeNull();
		});

		it('draws the Add Meal button right after the Month/List switch, so Tab goes from one to the other', () => {
			renderMobile();

			const buttons = screen.getAllByRole('button');
			const lastOption = buttons.indexOf(
				screen.getByRole('button', { name: 'List' }),
			);
			expect(buttons[lastOption + 1]).toBe(
				screen.getByTestId('mobile-add-meal-button'),
			);
		});

		it('uses a large segmented control on mobile', () => {
			renderMobile();

			expect(vi.mocked(SegmentedControl)).toHaveBeenCalledWith(
				expect.objectContaining({ size: 'lg', fullWidth: true }),
				undefined,
			);
		});

		it('calls setViewType when a mobile view is selected', () => {
			renderMobile();

			fireEvent.click(screen.getByRole('button', { name: 'List' }));

			expect(mockSetViewType).toHaveBeenCalledWith('list');
		});
	});
});
