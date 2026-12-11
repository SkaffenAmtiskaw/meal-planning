import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { makeDish, makeDishLinking, makeDishValues } from '#builders/dish';
import { useDishLinkingContext } from '#calendar/_components/MealForm/_hooks/useDishLinking';
import { usePlannerSavedItems } from '#calendar/_hooks/usePlannerSavedItems';
import { useFocusOnExpand, useIsMobile } from '@/_hooks';

import { Dish } from './Dish';
import classes from './Dish.module.css';

import type { CurrentDish } from '../../_hooks/useDish';
import { useDish } from '../../_hooks/useDish';
import { DishRow } from './_components/DishRow/DishRow';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'#calendar/_hooks/usePlannerSavedItems',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/usePlannerSavedItems'),
);
vi.mock(
	'../../_hooks/useDish',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_components/DishList/_hooks/useDish'
		),
);
vi.mock(
	'#calendar/_components/MealForm/_hooks/useDishLinking',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_hooks/useDishLinking'
		),
);
vi.mock('./_components/DishRow/DishRow', () => ({
	DishRow: vi.fn(
		({
			onTogglePanel,
			onToggleNote,
		}: {
			onTogglePanel: () => void;
			onToggleNote: () => void;
		}) => (
			<>
				<button type="button" onClick={onTogglePanel}>
					Toggle panel
				</button>
				<button type="button" onClick={onToggleNote}>
					Note chip
				</button>
			</>
		),
	),
}));
vi.mock('./_components/PhoneSavedList/PhoneSavedList', () => ({
	PhoneSavedList: vi.fn(() => <div data-testid="phone-list" />),
}));
vi.mock('./_components/DishPanel/DishPanel', () => ({
	DishPanel: vi.fn(() => <div data-testid="dish-panel" />),
}));
vi.mock('./_components/DishRecipeSection/DishRecipeSection', () => ({
	DishRecipeSection: vi.fn(() => null),
}));
vi.mock('./_components/DishNoteSection/DishNoteSection', () => ({
	DishNoteSection: vi.fn(() => null),
}));

const soup = makeDishValues({ key: 'soup', name: 'Soup' });

/**
 * The dish, with what the linking context says about it: whether it's the one
 * being linked, and the id of its open saved list, if any.
 */
const withDish = ({
	linking = false,
	listOpenId = null,
	...overrides
}: Partial<CurrentDish> & {
	linking?: boolean;
	listOpenId?: number | null;
} = {}) => {
	const dish = makeDish({ dish: soup, ...overrides });
	vi.mocked(useDish).mockReturnValue(dish);
	vi.mocked(useDishLinkingContext).mockReturnValue(
		makeDishLinking({
			linkingKey: linking ? dish.dish.key : 'another-dish',
			openDishList:
				listOpenId === null ? null : { key: dish.dish.key, id: listOpenId },
		}),
	);
};

const panel = () => screen.queryByTestId('dish-panel');
const phoneList = () => screen.queryByTestId('phone-list');
const rowProps = () => vi.mocked(DishRow).mock.lastCall?.[0];
const dishHasClass = (className: string) =>
	screen.getByTestId('dish').classList.contains(className);

describe('Dish', () => {
	beforeEach(() => {
		withDish();
	});

	it('opens and closes the panel from its row', () => {
		render(<Dish canDelete />);
		expect(panel()).toBeNull();
		expect(rowProps()?.panelOpen).toBe(false);

		fireEvent.click(screen.getByRole('button', { name: 'Toggle panel' }));
		expect(panel()).not.toBeNull();
		expect(rowProps()?.panelOpen).toBe(true);

		fireEvent.click(screen.getByRole('button', { name: 'Toggle panel' }));
		expect(panel()).toBeNull();
	});

	it('focuses the note when the note chip opens the panel, but not when it closes it', () => {
		const focusNote = vi.fn();
		vi.mocked(useFocusOnExpand).mockReturnValue({
			ref: { current: null },
			requestFocus: focusNote,
		});
		render(<Dish canDelete />);

		fireEvent.click(screen.getByRole('button', { name: 'Note chip' }));
		expect(panel()).not.toBeNull();
		expect(focusNote).toHaveBeenCalledTimes(1);

		fireEvent.click(screen.getByRole('button', { name: 'Note chip' }));
		expect(panel()).toBeNull();
		expect(focusNote).toHaveBeenCalledTimes(1);
	});

	it('shows the note under the row only while the panel is closed', () => {
		withDish({ dish: makeDishValues({ note: 'Buy bread' }) });
		render(<Dish canDelete />);
		expect(screen.queryByText('Buy bread')).not.toBeNull();

		fireEvent.click(screen.getByRole('button', { name: 'Toggle panel' }));

		expect(screen.queryByText('Buy bread')).toBeNull();
	});

	it('shows no note line for a dish without a note', () => {
		const { container } = render(<Dish canDelete />);

		expect(container.querySelector('p')).toBeNull();
	});

	it('marks a dish with a message with a red border and the message', () => {
		withDish({ nameError: 'Name this dish, or delete it.' });
		render(<Dish canDelete />);

		expect(dishHasClass(classes.nameless)).toBe(true);
		expect(screen.queryByText('Name this dish, or delete it.')).not.toBeNull();
	});

	it('shows no error on a dish that has a name or is blank', () => {
		render(<Dish canDelete />);

		expect(dishHasClass(classes.nameless)).toBe(false);
		expect(screen.queryByText('Name this dish, or delete it.')).toBeNull();
	});

	it('marks the dish being linked, and no other', () => {
		withDish({ linking: true });
		const { rerender } = render(<Dish canDelete />);
		expect(dishHasClass(classes.linking)).toBe(true);

		withDish();
		rerender(<Dish canDelete />);

		expect(dishHasClass(classes.linking)).toBe(false);
	});

	describe('on a phone', () => {
		beforeEach(() => {
			vi.mocked(useIsMobile).mockReturnValue(true);
		});

		afterEach(() => {
			vi.mocked(useIsMobile).mockReturnValue(false);
			vi.mocked(usePlannerSavedItems).mockReturnValue([]);
		});

		it('shows its open list, and tells its row the list is open', () => {
			vi.mocked(usePlannerSavedItems).mockReturnValue([
				{ _id: 'oats', name: 'Overnight Oats', kind: 'recipe', tags: [] },
			]);
			const { rerender } = render(<Dish canDelete />);
			expect(phoneList()).toBeNull();
			expect(rowProps()?.listOpen).toBe(false);

			withDish({ listOpenId: 1 });
			rerender(<Dish canDelete />);

			expect(phoneList()).not.toBeNull();
			expect(rowProps()?.listOpen).toBe(true);
		});

		it('keeps an open list hidden, and the chips showing, in a planner with no saved recipes until something is typed', () => {
			withDish({ dish: makeDishValues({ name: ' ' }), listOpenId: 1 });
			const { rerender } = render(<Dish canDelete />);
			expect(phoneList()).toBeNull();
			expect(rowProps()?.listOpen).toBe(false);

			withDish({ dish: makeDishValues({ name: 'Soup' }), listOpenId: 1 });
			rerender(<Dish canDelete />);

			expect(phoneList()).not.toBeNull();
			expect(rowProps()?.listOpen).toBe(true);
		});

		it('keeps the list through the same open, and starts it afresh on a new one', () => {
			withDish({ listOpenId: 1 });
			const { rerender } = render(<Dish canDelete />);
			const first = phoneList();

			rerender(<Dish canDelete />);
			expect(phoneList()).toBe(first);

			withDish({ listOpenId: 2 });
			rerender(<Dish canDelete />);

			expect(phoneList()).not.toBeNull();
			expect(phoneList()).not.toBe(first);
		});

		it("shows no phone list for another dish's open list", () => {
			vi.mocked(usePlannerSavedItems).mockReturnValue([
				{ _id: 'oats', name: 'Overnight Oats', kind: 'recipe', tags: [] },
			]);
			withDish();
			vi.mocked(useDishLinkingContext).mockReturnValue(
				makeDishLinking({ openDishList: { key: 'bread', id: 1 } }),
			);
			render(<Dish canDelete />);

			expect(phoneList()).toBeNull();
		});
	});

	it('never shows the phone list on desktop', () => {
		withDish({ listOpenId: 1 });
		render(<Dish canDelete />);

		expect(phoneList()).toBeNull();
		expect(rowProps()?.listOpen).toBe(false);
	});
});
