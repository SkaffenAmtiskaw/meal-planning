import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { MonthGridDayCell } from './MonthGridDayCell';

import type { DayKeyboardProps } from '../_hooks/types';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'@/_components',
	async () => await import('#mocks/@/_components/NumberMark'),
);

const DAY = DateTime.local(2024, 3, 15);

function dayProps(): DayKeyboardProps {
	return { tabIndex: -1, onClick: vi.fn(), onKeyDown: vi.fn(), ref: vi.fn() };
}

function renderCell(
	overrides: Partial<React.ComponentProps<typeof MonthGridDayCell>> = {},
) {
	return render(
		<MonthGridDayCell
			day={DAY}
			isToday={false}
			isCurrentMonth
			mealCount={0}
			dayProps={dayProps()}
			{...overrides}
		/>,
	);
}

describe('MonthGridDayCell', () => {
	it('rings today and marks the cell as the current date', () => {
		renderCell({ isToday: true });

		expect(screen.getByTestId('number-mark-15').getAttribute('data-ring')).toBe(
			'true',
		);
		expect(screen.getByTestId('day-cell').getAttribute('aria-current')).toBe(
			'date',
		);
	});

	it('neither rings nor marks another day as the current date', () => {
		renderCell();

		expect(screen.getByTestId('number-mark-15').getAttribute('data-ring')).toBe(
			'false',
		);
		expect(
			screen.getByTestId('day-cell').getAttribute('aria-current'),
		).toBeNull();
	});

	it('mutes a day outside the month', () => {
		renderCell({ isCurrentMonth: false });

		expect(
			screen.getByTestId('number-mark-15').getAttribute('data-muted'),
		).toBe('true');
	});

	it('never fills the number', () => {
		renderCell({ isToday: true });

		expect(
			screen.getByTestId('number-mark-15').getAttribute('data-filled'),
		).toBe('false');
	});

	it('labels the cell with its meal count only when it has meals', () => {
		const { unmount } = renderCell();
		expect(
			screen.getByTestId('day-cell').getAttribute('aria-label'),
		).toBeNull();
		unmount();

		renderCell({ mealCount: 2 });
		expect(screen.getByTestId('day-cell').getAttribute('aria-label')).toBe(
			'March 15, 2 meals',
		);
	});
});
