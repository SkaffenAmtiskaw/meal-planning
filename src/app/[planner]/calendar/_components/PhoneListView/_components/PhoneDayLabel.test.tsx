import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { PhoneDayLabel } from './PhoneDayLabel';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

const date = DateTime.local(2026, 11, 21);

describe('PhoneDayLabel', () => {
	it("rings today's label and marks it as the current date", () => {
		render(<PhoneDayLabel date={date} isToday />);

		const label = screen.getByText('Sat 21 Nov');
		expect(label.getAttribute('data-variant')).toBe('ring');
		expect(label.getAttribute('aria-current')).toBe('date');
	});

	it('shows any other day without the ring or the current-date mark', () => {
		render(<PhoneDayLabel date={date} isToday={false} />);

		const label = screen.getByText('Sat 21 Nov');
		expect(label.getAttribute('data-variant')).not.toBe('ring');
		expect(label.getAttribute('aria-current')).toBeNull();
	});
});
