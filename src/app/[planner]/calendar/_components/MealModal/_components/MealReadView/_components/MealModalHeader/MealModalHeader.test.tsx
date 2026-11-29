import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { Box } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { TAG_COLORS } from '@/_theme/colors';

import { MealModalHeader } from './MealModalHeader';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));
vi.mock('#calendar/_components/MealDate/MealDate', () => ({
	MealDate: vi.fn(() => null),
}));
vi.mock('@/_components', () => ({
	ModalShellHeader: vi.fn(
		({ above, below }: { above?: ReactNode; below?: ReactNode }) => (
			<>
				{above}
				<div data-testid="below">{below}</div>
			</>
		),
	),
}));

const meal: CalendarMeal = {
	id: 'meal-1',
	date: '2026-11-29',
	name: 'Dinner',
	color: 'honey',
	dishes: [],
};

describe('MealModalHeader', () => {
	it("fills the color square with the border of the meal's color", () => {
		render(<MealModalHeader meal={meal} onClose={vi.fn()} />);

		expect(Box).toHaveBeenCalledWith(
			expect.objectContaining({ bg: TAG_COLORS.honey.border }),
			undefined,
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
