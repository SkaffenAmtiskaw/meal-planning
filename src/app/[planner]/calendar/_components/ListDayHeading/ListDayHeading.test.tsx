import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { ListDayHeading } from './ListDayHeading';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

const date = DateTime.local(2026, 12, 19);

describe('ListDayHeading', () => {
	it('marks today as the current date', () => {
		render(
			<ListDayHeading date={date} isToday>
				Sat 19 Dec
			</ListDayHeading>,
		);

		expect(screen.getByText('Sat 19 Dec').getAttribute('aria-current')).toBe(
			'date',
		);
	});

	it('does not mark any other day as the current date', () => {
		render(
			<ListDayHeading date={date} isToday={false}>
				Sat 19 Dec
			</ListDayHeading>,
		);

		expect(
			screen.getByText('Sat 19 Dec').getAttribute('aria-current'),
		).toBeNull();
	});
});
