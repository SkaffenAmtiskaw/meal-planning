import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ButtonHTMLAttributes } from 'react';

import { makeDish, makeDishLinking, makeDishValues } from '#builders/dish';
import { useDish } from '#calendar/_components/MealForm/_components/DishList/_hooks/useDish';
import { useDishLinkingContext } from '#calendar/_components/MealForm/_hooks/useDishLinking';
import { usePlannerSavedItems } from '#calendar/_hooks/usePlannerSavedItems';
import type { DishSource } from '@/_actions/calendar/types';

import { RecipeChip } from './RecipeChip';

vi.mock(
	'#calendar/_components/MealForm/_hooks/useDishLinking',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_hooks/useDishLinking'
		),
);
vi.mock('@/_components', () => ({
	PillButton: vi.fn((props: ButtonHTMLAttributes<HTMLButtonElement>) => (
		<button type="button" {...props} />
	)),
}));
vi.mock(
	'#calendar/_hooks/usePlannerSavedItems',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/usePlannerSavedItems'),
);
vi.mock(
	'#calendar/_components/MealForm/_components/DishList/_hooks/useDish',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_components/DishList/_hooks/useDish'
		),
);

const onTogglePanel = vi.fn();

const renderChip = (source: DishSource | null) => {
	vi.mocked(useDish).mockReturnValue(
		makeDish({ dish: makeDishValues({ key: 'soup', source }) }),
	);
	const linking = makeDishLinking();
	vi.mocked(useDishLinkingContext).mockReturnValue(linking);
	render(<RecipeChip onTogglePanel={onTogglePanel} />);
	return linking;
};

describe('RecipeChip', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('reads "Link recipe" while nothing is linked, and starts linking the dish rather than opening the panel', () => {
		const linking = renderChip(null);

		fireEvent.click(screen.getByRole('button', { name: 'Link recipe' }));

		expect(linking.startLinking).toHaveBeenCalledWith('soup');
		expect(onTogglePanel).not.toHaveBeenCalled();
	});

	it("shows a saved recipe's name, in full on hover", () => {
		vi.mocked(usePlannerSavedItems).mockReturnValueOnce([
			{ _id: 'saved-1', name: 'Lemon Herb Chicken', kind: 'recipe', tags: [] },
		]);
		renderChip({ kind: 'saved', savedId: 'saved-1' });

		const chip = screen.getByRole('button', { name: 'Lemon Herb Chicken' });
		expect(chip.getAttribute('title')).toBe('Lemon Herb Chicken');
	});

	it('shows a reference without its protocol, and in full on hover', () => {
		renderChip({ kind: 'reference', text: 'https://example.com/soup' });

		const chip = screen.getByRole('button', { name: 'example.com/soup' });
		expect(chip.getAttribute('title')).toBe('https://example.com/soup');
	});

	it('opens or closes the panel once something is linked', () => {
		const linking = renderChip({ kind: 'reference', text: 'p. 12' });

		fireEvent.click(screen.getByRole('button', { name: 'p. 12' }));

		expect(onTogglePanel).toHaveBeenCalledTimes(1);
		expect(linking.startLinking).not.toHaveBeenCalled();
	});
});
