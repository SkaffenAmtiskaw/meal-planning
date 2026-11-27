import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useTodayOrThrow } from '@/_hooks';

import { MealDateSubtitle } from './MealDateSubtitle';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

describe('MealDateSubtitle', () => {
	beforeEach(() => {
		vi.mocked(useTodayOrThrow).mockReturnValue(DateTime.local(2026, 11, 27));
	});

	it("shows a date in the viewer's year without the year", () => {
		render(<MealDateSubtitle date="2026-11-27" />);

		expect(screen.getByTestId('modal-subtitle').textContent).toBe(
			'Friday, November 27',
		);
	});

	it("shows the year for a date outside the viewer's year", () => {
		render(<MealDateSubtitle date="2027-01-08" />);

		expect(screen.getByTestId('modal-subtitle').textContent).toBe(
			'Friday, January 8, 2027',
		);
	});

	it('keeps an empty line while the meal has no date', () => {
		render(<MealDateSubtitle date="" />);

		expect(screen.getByTestId('modal-subtitle').textContent).toBe(' ');
	});
});
