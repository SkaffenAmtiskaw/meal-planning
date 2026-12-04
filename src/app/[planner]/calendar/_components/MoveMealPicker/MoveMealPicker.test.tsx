import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { MoveMealPicker } from './MoveMealPicker';

import { MealDatePickerLayer } from '../MealDatePickerLayer/MealDatePickerLayer';
import { useMoveMeal } from './_hooks/useMoveMeal/useMoveMeal';

vi.mock('../MealDatePickerLayer/MealDatePickerLayer', () => ({
	MealDatePickerLayer: vi.fn(() => null),
}));
vi.mock('./_hooks/useMoveMeal/useMoveMeal', () => ({
	useMoveMeal: vi.fn(() => ({ moveTo: vi.fn(), moving: false })),
}));

const meal = makeCalendarMeal({ id: 'dinner', date: '2026-09-24' });
const moveTo = vi.fn();
const returnFocus = vi.fn();
const renderTrigger = vi.fn(() => <button type="button">Move to…</button>);

const layerProps = () => {
	const props = vi.mocked(MealDatePickerLayer).mock.lastCall?.[0];
	if (!props) throw new Error('MealDatePickerLayer was not rendered.');
	return props;
};

const renderPicker = () =>
	render(
		<MoveMealPicker
			meal={meal}
			plannerId="planner-1"
			returnFocus={returnFocus}
			renderTrigger={renderTrigger}
		/>,
	);

describe('MoveMealPicker', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMoveMeal).mockReturnValue({ moveTo, moving: false });
	});

	it("moves the meal it shows in the planner, with the caller's focus return", () => {
		renderPicker();

		expect(useMoveMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			returnFocus,
		});
	});

	it("opens the Move to picker on the meal's day, where the caller puts it, and moves the meal to the day picked", () => {
		render(
			<MoveMealPicker
				meal={meal}
				plannerId="planner-1"
				returnFocus={returnFocus}
				renderTrigger={renderTrigger}
				position="top-start"
			/>,
		);

		layerProps().onPick('2026-09-25');

		expect(layerProps()).toMatchObject({
			label: 'Move to',
			mealDate: '2026-09-24',
			position: 'top-start',
		});
		expect(moveTo).toHaveBeenCalledWith('2026-09-25');
	});

	it.for([
		true,
		false,
	])("tells the caller's button whether the move is saving (%s)", (moving) => {
		vi.mocked(useMoveMeal).mockReturnValue({ moveTo, moving });
		renderPicker();
		const onClick = vi.fn();

		layerProps().renderTrigger({ opened: true, onClick });

		expect(renderTrigger).toHaveBeenCalledWith({
			opened: true,
			onClick,
			busy: moving,
		});
	});
});
