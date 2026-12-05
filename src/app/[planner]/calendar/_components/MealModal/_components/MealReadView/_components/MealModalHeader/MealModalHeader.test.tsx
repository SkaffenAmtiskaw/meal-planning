import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Box } from '@mantine/core';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { TAG_COLORS } from '@/_theme/colors';

import { MealModalHeader } from './MealModalHeader';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));
vi.mock('#calendar/_components/MealDate/MealDate', () => ({
	MealDate: vi.fn(() => null),
}));
vi.mock(
	'@/_components',
	async () => await import('#mocks/@/_components/ModalShellHeader'),
);

const meal = makeCalendarMeal({ date: '2026-11-29', color: 'honey' });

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

		expect(screen.getByTestId('header-below').textContent).toBe(
			'Family dinner',
		);
	});

	it('draws nothing under the title when the meal has no description', () => {
		render(<MealModalHeader meal={meal} onClose={vi.fn()} />);

		expect(screen.getByTestId('header-below').childNodes).toHaveLength(0);
	});
});
