import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Paper } from '@mantine/core';

import { TAG_COLORS } from '@/_theme/colors';

import { MonthMealCard } from './MonthMealCard';

import type { CalendarMeal } from '../Calendar';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));

const meal: CalendarMeal = {
	id: '1',
	date: '2024-01-15',
	name: 'Breakfast',
	color: 'honey',
	dishes: [],
};

describe('MonthMealCard', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("fills and borders the card in the meal's color", () => {
		render(<MonthMealCard meal={meal} />);
		expect(Paper).toHaveBeenCalledWith(
			expect.objectContaining({
				bg: TAG_COLORS.honey.bg,
				bd: `1px solid ${TAG_COLORS.honey.border}`,
			}),
			undefined,
		);
	});

	it('calls onClick when clicked', () => {
		const onClick = vi.fn();
		render(<MonthMealCard meal={meal} onClick={onClick} />);
		fireEvent.click(screen.getByText('Breakfast'));
		expect(onClick).toHaveBeenCalledOnce();
	});

	it('renders description when present and omits it when absent', () => {
		const { rerender } = render(
			<MonthMealCard meal={{ ...meal, description: 'Eggs and toast' }} />,
		);
		expect(screen.getByText('Eggs and toast')).toBeDefined();

		rerender(<MonthMealCard meal={meal} />);
		expect(screen.queryByText('Eggs and toast')).toBeNull();
	});
});
