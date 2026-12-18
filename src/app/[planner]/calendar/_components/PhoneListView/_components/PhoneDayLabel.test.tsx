import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { PhoneDayLabel } from './PhoneDayLabel';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

const date = DateTime.local(2026, 11, 21);

describe('PhoneDayLabel', () => {
	it("rings today's label", () => {
		render(<PhoneDayLabel date={date} isToday />);

		expect(screen.getByText('Sat 21 Nov').getAttribute('data-variant')).toBe(
			'ring',
		);
	});

	it('does not ring any other day', () => {
		render(<PhoneDayLabel date={date} isToday={false} />);

		expect(
			screen.getByText('Sat 21 Nov').getAttribute('data-variant'),
		).not.toBe('ring');
	});
});
