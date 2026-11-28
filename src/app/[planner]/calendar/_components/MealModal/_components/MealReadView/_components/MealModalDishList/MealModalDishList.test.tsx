import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { DishesHeading } from '#calendar/_components/DishesHeading/DishesHeading';
import { updateDishNote } from '@/_actions/calendar';
import { useCanWrite } from '@/app/[planner]/_components';

import { MealModalDishList } from './MealModalDishList';

import { DishNoteEditor } from './_components/DishNoteEditor/DishNoteEditor';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'@/_actions/calendar',
	async () => await import('#mocks/@/_actions/calendar'),
);
vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);
vi.mock('#calendar/_components/DishesHeading/DishesHeading', () => ({
	DishesHeading: vi.fn(() => null),
}));
vi.mock('#calendar/_components/DishNote/DishNote', () => ({
	DishNote: vi.fn(({ note }) => note ?? null),
}));
vi.mock('./_components/DishNoteButton/DishNoteButton', () => ({
	DishNoteButton: vi.fn(({ hasNote, onClick, autoFocus }) => (
		<button type="button" onClick={onClick} data-autofocus={autoFocus}>
			{hasNote ? 'Edit note' : 'Add note'}
		</button>
	)),
}));
vi.mock('./_components/DishNoteEditor/DishNoteEditor', () => ({
	DishNoteEditor: vi.fn(({ label }) => <textarea aria-label={label} />),
}));
vi.mock('./_components/MealModalDishRow/MealModalDishRow', () => ({
	MealModalDishRow: vi.fn(
		({
			dish,
			note,
			action,
		}: {
			dish: { name: string };
			note: ReactNode;
			action?: ReactNode;
		}) => (
			<div data-testid="dish-row">
				{dish.name}
				{note}
				{action}
			</div>
		),
	),
}));

const meal: CalendarMeal = {
	id: 'meal-1',
	date: '2026-11-28',
	name: 'Dinner - Meatless',
	borderColor: '#000',
	dishes: [
		{ _id: 'beans', name: 'Refried Beans', note: 'Two cans of pintos.' },
		{ _id: 'pico', name: 'Pico de Gallo' },
	],
};

const renderList = (dishes = meal.dishes) =>
	render(
		<MealModalDishList meal={{ ...meal, dishes }} plannerId="planner-1" />,
	);

const editorProps = () => vi.mocked(DishNoteEditor).mock.lastCall?.[0];

describe('MealModalDishList', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('draws a heading with the count and a row for each dish', () => {
		renderList();

		expect(vi.mocked(DishesHeading).mock.calls[0][0]).toEqual({ count: 2 });
		expect(screen.getAllByTestId('dish-row')).toHaveLength(2);
	});

	it('draws nothing for a meal with no dishes', () => {
		const { container } = renderList([]);

		expect(container.firstChild).toBeNull();
		expect(DishesHeading).not.toHaveBeenCalled();
	});

	it('offers Edit note on a dish with a note and Add note on one without', () => {
		renderList();

		expect(
			screen.getAllByRole('button').map((button) => button.textContent),
		).toEqual(['Edit note', 'Add note']);
	});

	it('offers no note buttons to a read-only member', () => {
		vi.mocked(useCanWrite).mockReturnValueOnce(false);

		renderList();

		expect(screen.queryAllByRole('button')).toHaveLength(0);
	});

	it("opens a dish's note box in place of its note line and button", () => {
		renderList();

		fireEvent.click(screen.getByRole('button', { name: 'Edit note' }));

		const [beansRow] = screen.getAllByTestId('dish-row');
		expect(beansRow.textContent).toBe('Refried Beans');
		expect(
			screen.getByRole('textbox', { name: 'Note for Refried Beans' }),
		).toBeDefined();
		expect(editorProps()?.note).toBe('Two cans of pintos.');
	});

	it('opening a second note box closes the first', () => {
		renderList();

		fireEvent.click(screen.getByRole('button', { name: 'Edit note' }));
		fireEvent.click(screen.getByRole('button', { name: 'Add note' }));

		expect(screen.getAllByRole('textbox')).toHaveLength(1);
		expect(
			screen.getByRole('textbox', { name: 'Note for Pico de Gallo' }),
		).toBeDefined();
	});

	it.each([
		['cancelled', 'onCancel'],
		['saved', 'onSaved'],
	] as const)('closes the box once it is %s, and focuses its button', (_case, callback) => {
		renderList();

		fireEvent.click(screen.getByRole('button', { name: 'Edit note' }));
		act(() => editorProps()?.[callback]());

		expect(screen.queryByRole('textbox')).toBeNull();
		expect(
			screen
				.getAllByRole('button')
				.map((button) => button.getAttribute('data-autofocus')),
		).toEqual(['true', 'false']);
	});

	it('saves the note to the dish in this meal', () => {
		renderList();

		fireEvent.click(screen.getByRole('button', { name: 'Add note' }));
		editorProps()?.save('Fresh, not jarred.');

		expect(updateDishNote).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			mealId: 'meal-1',
			dishId: 'pico',
			note: 'Fresh, not jarred.',
		});
	});
});
