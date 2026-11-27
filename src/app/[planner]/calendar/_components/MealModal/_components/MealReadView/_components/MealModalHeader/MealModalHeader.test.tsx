import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { DateTime } from 'luxon';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { useTodayOrThrow } from '@/_hooks';

import { MealModalHeader } from './MealModalHeader';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('@/_components', () => ({
	ModalShellHeader: vi.fn(
		({ above, below }: { above?: ReactNode; below?: ReactNode }) => (
			<div>
				<div data-testid="above">{above}</div>
				<div data-testid="below">{below}</div>
			</div>
		),
	),
}));

const meal: CalendarMeal = {
	id: 'meal-1',
	date: '2026-11-29',
	name: 'Dinner',
	borderColor: '#000',
	dishes: [],
};

describe('MealModalHeader', () => {
	beforeEach(() => {
		vi.mocked(useTodayOrThrow).mockReturnValue(DateTime.local(2026, 11, 27));
	});

	it("shows the meal's date without the year in the viewer's year", () => {
		render(<MealModalHeader meal={meal} onClose={vi.fn()} />);

		expect(screen.getByTestId('above').textContent).toBe('Sunday, November 29');
	});

	it("shows the year for a meal outside the viewer's year", () => {
		render(
			<MealModalHeader
				meal={{ ...meal, date: '2027-01-08' }}
				onClose={vi.fn()}
			/>,
		);

		expect(screen.getByTestId('above').textContent).toBe(
			'Friday, January 8, 2027',
		);
	});

	it('shows the description under the title when the meal has one', () => {
		render(
			<MealModalHeader
				meal={{ ...meal, description: 'Family dinner' }}
				onClose={vi.fn()}
			/>,
		);

		expect(screen.getByTestId('below').textContent).toBe('Family dinner');
	});

	it('draws nothing under the title when the meal has no description', () => {
		render(<MealModalHeader meal={meal} onClose={vi.fn()} />);

		expect(screen.getByTestId('below').childNodes).toHaveLength(0);
	});
});
