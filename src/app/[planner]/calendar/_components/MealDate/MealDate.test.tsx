import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useTodayOrThrow } from '@/_hooks';

import { MealDate } from './MealDate';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

describe('MealDate', () => {
	beforeEach(() => {
		vi.mocked(useTodayOrThrow).mockReturnValue(DateTime.local(2026, 11, 27));
	});

	it("shows a date in the viewer's year without the year", () => {
		render(<MealDate date="2026-11-27" />);

		expect(screen.getByTestId('meal-date').textContent).toBe(
			'Friday, November 27',
		);
	});

	it("shows the year for a date outside the viewer's year", () => {
		render(<MealDate date="2027-01-08" />);

		expect(screen.getByTestId('meal-date').textContent).toBe(
			'Friday, January 8, 2027',
		);
	});

	it('keeps an empty line while the meal has no date', () => {
		render(<MealDate date="" />);

		expect(screen.getByTestId('meal-date').textContent).toBe(' ');
	});
});
