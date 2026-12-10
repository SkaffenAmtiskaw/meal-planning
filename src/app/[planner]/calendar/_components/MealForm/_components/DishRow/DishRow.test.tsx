import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ComponentProps } from 'react';

import { useIsMobile } from '@/_hooks';

import { DishRow } from './DishRow';
import classes from './DishRow.module.css';

import { DishNameInput } from '../DishNameInput/DishNameInput';
import { DishNameSearch } from '../DishNameSearch/DishNameSearch';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'../../_hooks/useDish',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_hooks/useDish'
		),
);
vi.mock('../DishNameInput/DishNameInput', () => ({
	DishNameInput: vi.fn(() => null),
}));
vi.mock('../DishNameSearch/DishNameSearch', () => ({
	DishNameSearch: vi.fn(() => null),
}));
vi.mock('../DeleteDishButton/DeleteDishButton', () => ({
	DeleteDishButton: vi.fn(() => <button type="button">Delete dish</button>),
}));
vi.mock('../RecipeChip/RecipeChip', () => ({
	RecipeChip: vi.fn(() => <button type="button">Recipe chip</button>),
}));
vi.mock('../NoteChip/NoteChip', () => ({
	NoteChip: vi.fn(() => <button type="button">Note chip</button>),
}));

const onTogglePanel = vi.fn();

const renderRow = (props: Partial<ComponentProps<typeof DishRow>> = {}) =>
	render(
		<DishRow
			canDelete
			panelOpen={false}
			listOpen={false}
			onTogglePanel={onTogglePanel}
			onToggleNote={vi.fn()}
			nameRef={null}
			{...props}
		/>,
	);

const rowHasClass = (className: string) =>
	screen.getByTestId('dish-row').classList.contains(className);

describe('DishRow', () => {
	it('shows the delete button when the dish can be deleted', () => {
		renderRow();

		expect(screen.getByRole('button', { name: 'Delete dish' })).toBeDefined();
		expect(rowHasClass(classes.noDelete)).toBe(false);
	});

	it("hides the delete button, and lets the name take its place, when it's the meal's last dish", () => {
		renderRow({ canDelete: false });

		expect(screen.queryByRole('button', { name: 'Delete dish' })).toBeNull();
		expect(rowHasClass(classes.noDelete)).toBe(true);
	});

	it('toggles the panel from the arrow, which says whether the panel is open', () => {
		const { rerender } = renderRow();

		fireEvent.click(screen.getByRole('button', { name: 'Expand dish' }));
		expect(onTogglePanel).toHaveBeenCalledTimes(1);

		rerender(
			<DishRow
				canDelete
				panelOpen
				listOpen={false}
				onTogglePanel={onTogglePanel}
				onToggleNote={vi.fn()}
				nameRef={null}
			/>,
		);
		expect(screen.getByRole('button', { name: 'Collapse dish' })).toBeDefined();
	});

	it('hides the chips and arrow while the phone list is open', () => {
		renderRow({ listOpen: true });

		expect(screen.queryByRole('button', { name: 'Recipe chip' })).toBeNull();
		expect(screen.queryByRole('button', { name: 'Expand dish' })).toBeNull();
		expect(rowHasClass(classes.listOpen)).toBe(true);
	});

	describe('on a phone', () => {
		beforeEach(() => {
			vi.mocked(useIsMobile).mockReturnValue(true);
		});

		afterEach(() => {
			vi.mocked(useIsMobile).mockReturnValue(false);
		});

		it('searches saved recipes from the name field instead of the desktop field', () => {
			vi.mocked(DishNameInput).mockClear();
			renderRow();

			expect(vi.mocked(DishNameSearch)).toHaveBeenCalled();
			expect(vi.mocked(DishNameInput)).not.toHaveBeenCalled();
		});
	});
});
