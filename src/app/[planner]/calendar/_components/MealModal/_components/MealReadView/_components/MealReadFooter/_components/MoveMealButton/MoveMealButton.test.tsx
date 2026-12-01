import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { MoveMealButton } from './MoveMealButton';

import { MealDatePickerButton } from '../MealDatePickerButton/MealDatePickerButton';
import { useMoveMeal } from './_hooks/useMoveMeal/useMoveMeal';

vi.mock('../../_hooks/useMealFocusReturn/useMealFocusReturn', () => ({
	useMealFocusReturn: vi.fn(() => ({
		buttonRef: { current: null },
		returnFocus: vi.fn(),
	})),
}));
vi.mock('../MealDatePickerButton/MealDatePickerButton', () => ({
	MealDatePickerButton: vi.fn(() => null),
}));
vi.mock('./_hooks/useMoveMeal/useMoveMeal', () => ({
	useMoveMeal: vi.fn(() => ({ moveTo: vi.fn(), moving: false })),
}));

const meal = makeCalendarMeal({ id: 'dinner', date: '2026-09-24' });
const moveTo = vi.fn();

const pickerProps = () => {
	const props = vi.mocked(MealDatePickerButton).mock.lastCall?.[0];
	if (!props) throw new Error('MealDatePickerButton was not rendered.');
	return props;
};

const renderButton = () =>
	render(<MoveMealButton meal={meal} plannerId="planner-1" />);

describe('MoveMealButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMoveMeal).mockReturnValue({ moveTo, moving: false });
	});

	it('moves the meal it shows in the planner', () => {
		renderButton();

		expect(useMoveMeal).toHaveBeenCalledWith(
			expect.objectContaining({ plannerId: 'planner-1', meal }),
		);
	});

	it('moves the meal to the day picked', () => {
		renderButton();

		pickerProps().onPick('2026-09-25');

		expect(moveTo).toHaveBeenCalledWith('2026-09-25');
	});

	it("saves nothing when the meal's own date is picked", () => {
		renderButton();

		pickerProps().onPick('2026-09-24');

		expect(moveTo).not.toHaveBeenCalled();
	});

	it('shows it is working while the move saves', () => {
		vi.mocked(useMoveMeal).mockReturnValue({ moveTo, moving: true });

		renderButton();

		expect(pickerProps().busy).toBe(true);
	});
});
