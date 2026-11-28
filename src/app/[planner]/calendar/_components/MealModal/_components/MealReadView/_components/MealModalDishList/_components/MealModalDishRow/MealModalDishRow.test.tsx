import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { dishSource } from '#calendar/_components/_utils/dishSource';
import type { ResolvedDish } from '#calendar/_utils/types';

import { MealModalDishRow } from './MealModalDishRow';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('#calendar/_components/_utils/dishSource', () => ({
	dishSource: vi.fn(),
}));
vi.mock('#calendar/_components/DishLink/DishLink', () => ({
	DishLink: vi.fn(() => null),
}));
vi.mock('#calendar/_components/DishSourceMark/DishSourceMark', () => ({
	DishSourceMark: vi.fn(() => null),
}));

const dish: ResolvedDish = { _id: 'dish-1', name: 'Pot Roast' };

describe('MealModalDishRow', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('shows where a dish with a source comes from', () => {
		vi.mocked(dishSource).mockReturnValue({
			kind: 'reference',
			text: 'Joy of Cooking p. 412',
		});

		render(<MealModalDishRow dish={dish} plannerId="planner-1" note={null} />);

		expect(screen.getByText('Joy of Cooking p. 412')).toBeDefined();
	});

	it('shows no source line for a dish with no source', () => {
		vi.mocked(dishSource).mockReturnValue({ kind: 'none' });

		const { container } = render(
			<MealModalDishRow dish={dish} plannerId="planner-1" note={null} />,
		);

		expect(container.textContent).toBe('');
	});

	it('draws the note and action it is given', () => {
		vi.mocked(dishSource).mockReturnValue({ kind: 'none' });

		const { container } = render(
			<MealModalDishRow
				dish={dish}
				plannerId="planner-1"
				note="Low and slow."
				action={<button type="button">Edit note</button>}
			/>,
		);

		expect(container.textContent).toBe('Low and slow.Edit note');
	});
});
