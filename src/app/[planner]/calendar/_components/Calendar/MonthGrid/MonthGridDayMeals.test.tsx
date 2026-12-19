import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MonthGridDayMeals } from './MonthGridDayMeals';
import type { MonthGridMeal } from './types';

import type { ItemKeyboardProps } from '../_hooks/types';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

function itemProps(): ItemKeyboardProps {
	return { tabIndex: -1, ref: vi.fn() };
}

function makeMeals(count: number): MonthGridMeal[] {
	return Array.from({ length: count }, (_, i) => ({
		id: String(i + 1),
		date: '2024-03-15',
		name: `Meal ${String.fromCharCode(65 + i)}`,
	}));
}

function renderMeals(
	overrides: Partial<React.ComponentProps<typeof MonthGridDayMeals>> = {},
) {
	return render(
		<MonthGridDayMeals
			meals={[]}
			getItemProps={itemProps}
			renderMeal={(meal) => <span>{meal.name}</span>}
			{...overrides}
		/>,
	);
}

describe('MonthGridDayMeals', () => {
	it('draws nothing for a day with no meals', () => {
		const { container } = renderMeals();

		expect(container.childElementCount).toBe(0);
	});

	it('draws only the first two meals and counts the rest', () => {
		const { container } = renderMeals({ meals: makeMeals(4) });

		expect(container.textContent).toBe('Meal AMeal B+2 more');
	});

	it('counts nothing when every meal is drawn', () => {
		const { container } = renderMeals({ meals: makeMeals(2) });

		expect(container.textContent).toBe('Meal AMeal B');
	});

	it('gives each meal its own keyboard props', () => {
		const meals = makeMeals(2);
		const propsById: Record<string, ItemKeyboardProps> = {
			1: itemProps(),
			2: itemProps(),
		};
		const renderMeal = vi.fn(() => null);

		renderMeals({ meals, getItemProps: (id) => propsById[id], renderMeal });

		expect(renderMeal).toHaveBeenCalledWith(meals[0], propsById[1]);
		expect(renderMeal).toHaveBeenCalledWith(meals[1], propsById[2]);
	});

	it('keeps a click on a meal from reaching the day', () => {
		const onDayClick = vi.fn();
		render(
			<button type="button" onClick={onDayClick}>
				<MonthGridDayMeals
					meals={makeMeals(3)}
					getItemProps={itemProps}
					renderMeal={(meal) => <span>{meal.name}</span>}
				/>
			</button>,
		);

		fireEvent.click(screen.getByText('Meal A'));
		expect(onDayClick).not.toHaveBeenCalled();

		fireEvent.click(screen.getByText('+1 more'));
		expect(onDayClick).toHaveBeenCalledOnce();
	});
});
