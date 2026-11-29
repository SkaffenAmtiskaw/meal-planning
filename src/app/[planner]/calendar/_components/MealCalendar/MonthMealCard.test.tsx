import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Paper, Text } from '@mantine/core';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { TAG_COLORS } from '@/_theme/colors';

import { MonthMealCard } from './MonthMealCard';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));

const meal = makeCalendarMeal({
	id: '1',
	date: '2024-01-15',
	name: 'Breakfast',
	color: 'honey',
});

describe('MonthMealCard', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("fills, borders and colors the card's text in the meal's color", () => {
		render(<MonthMealCard meal={{ ...meal, description: 'Eggs and toast' }} />);
		expect(Paper).toHaveBeenCalledWith(
			expect.objectContaining({
				bg: TAG_COLORS.honey.bg,
				bd: `1px solid ${TAG_COLORS.honey.border}`,
			}),
			undefined,
		);
		const textColor = expect.objectContaining({ c: TAG_COLORS.honey.text });
		expect(Text).toHaveBeenCalledTimes(2);
		expect(Text).toHaveBeenNthCalledWith(1, textColor, undefined);
		expect(Text).toHaveBeenNthCalledWith(2, textColor, undefined);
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
