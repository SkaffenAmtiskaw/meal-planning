import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DishLink } from '#calendar/_components/DishLink/DishLink';
import type { ResolvedDish } from '#calendar/_utils/types';

import { MealDishList } from './MealDishList';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('#calendar/_components/DishLink/DishLink', () => ({
	DishLink: vi.fn(({ dish }) => <span>{dish.name}</span>),
}));
vi.mock('#calendar/_components/DishNote/DishNote', () => ({
	DishNote: vi.fn(() => null),
}));

const dish: ResolvedDish = { _id: 'dish-1', name: 'Grilled Salmon' };

function renderList(dishes: ResolvedDish[]) {
	return render(<MealDishList dishes={dishes} plannerId="planner-1" />);
}

describe('MealDishList', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('draws each dish through DishLink, in order', () => {
		renderList([dish, { _id: 'dish-2', name: 'Asparagus' }]);

		const items = screen.getAllByRole('listitem');
		expect(items.map((item) => item.textContent)).toEqual([
			'Grilled Salmon',
			'Asparagus',
		]);
		expect(DishLink).toHaveBeenCalledWith(
			expect.objectContaining({ dish, plannerId: 'planner-1', size: 'sm' }),
			undefined,
		);
	});

	it('marks a url dish with an icon that screen readers skip', () => {
		const { container } = renderList([
			{ ...dish, source: { url: 'https://example.com' } },
		]);

		expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
			'true',
		);
	});

	it('marks a saved bookmark with the same icon', () => {
		const { container } = renderList([
			{
				...dish,
				source: { saved: { _id: 'b-1', url: 'https://example.com' } },
			},
		]);

		expect(container.querySelector('svg')).not.toBeNull();
		expect(screen.queryByText('Saved recipe')).toBeNull();
	});

	it('draws no icon for a dish without a url', () => {
		const { container } = renderList([
			{ ...dish, source: { saved: { _id: 'r-1' } } },
		]);

		expect(container.querySelector('svg')).toBeNull();
	});

	it("shows a book dish's reference", () => {
		renderList([{ ...dish, source: { ref: 'Cookbook p.12' } }]);

		expect(screen.getByText('Cookbook p.12')).toBeDefined();
	});

	it('shows only the name for a dish with no source', () => {
		renderList([dish]);

		expect(screen.getByRole('listitem').textContent).toBe('Grilled Salmon');
	});
});
