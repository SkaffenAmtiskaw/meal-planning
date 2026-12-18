import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { ListDayDate } from './ListDayDate';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'@/_components',
	async () => await import('#mocks/@/_components/NumberMark'),
);

describe('ListDayDate', () => {
	it('rings today', () => {
		render(<ListDayDate date={DateTime.local(2024, 6, 15)} isToday />);

		expect(screen.getByTestId('number-mark-15').getAttribute('data-ring')).toBe(
			'true',
		);
	});

	it('does not ring any other day', () => {
		render(<ListDayDate date={DateTime.local(2024, 6, 15)} isToday={false} />);

		expect(screen.getByTestId('number-mark-15').getAttribute('data-ring')).toBe(
			'false',
		);
	});

	it('shows the month abbreviation on the first of the month', () => {
		render(<ListDayDate date={DateTime.local(2024, 6, 1)} isToday={false} />);

		expect(screen.getByText('Jun')).toBeDefined();
	});

	it('does not show the month abbreviation on other days', () => {
		render(<ListDayDate date={DateTime.local(2024, 6, 15)} isToday={false} />);

		expect(screen.queryByText('Jun')).toBeNull();
	});
});
