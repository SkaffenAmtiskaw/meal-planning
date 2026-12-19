import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { AgendaHeading } from './AgendaHeading';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

const date = DateTime.local(2024, 3, 15);

describe('AgendaHeading', () => {
	it('prefixes the date with "Today · " when the day is today', () => {
		render(<AgendaHeading date={date} isToday />);

		expect(screen.getByText('Today · Friday, March 15')).toBeDefined();
	});

	it('shows only the date on any other day', () => {
		render(<AgendaHeading date={date} isToday={false} />);

		expect(screen.getByText('Friday, March 15')).toBeDefined();
	});

	it('is marked as its day, so focus can land on it', () => {
		render(<AgendaHeading date={date} isToday={false} />);

		const heading = screen.getByText('Friday, March 15');

		expect(heading.getAttribute('data-day')).toBe('2024-03-15');
		expect(heading.getAttribute('tabindex')).toBe('-1');
	});
});
