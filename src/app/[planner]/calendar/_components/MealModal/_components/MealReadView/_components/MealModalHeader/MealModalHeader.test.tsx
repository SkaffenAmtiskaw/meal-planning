import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import type { CalendarMeal } from '#calendar/_components/Calendar';

import { MealModalHeader } from './MealModalHeader';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('#calendar/_components/MealDate/MealDate', () => ({
	MealDate: vi.fn(() => null),
}));
vi.mock('@/_components', () => ({
	ModalShellHeader: vi.fn(({ below }: { below?: ReactNode }) => (
		<div data-testid="below">{below}</div>
	)),
}));

const meal: CalendarMeal = {
	id: 'meal-1',
	date: '2026-11-29',
	name: 'Dinner',
	borderColor: '#000',
	dishes: [],
};

describe('MealModalHeader', () => {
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
