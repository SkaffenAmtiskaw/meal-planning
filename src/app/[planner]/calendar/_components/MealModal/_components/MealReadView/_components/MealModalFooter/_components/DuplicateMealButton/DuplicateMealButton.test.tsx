import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { DuplicateMealButton } from './DuplicateMealButton';

import { useMealFocusReturn } from '../../_hooks/useMealFocusReturn/useMealFocusReturn';
import { MealDatePickerButton } from '../MealDatePickerButton/MealDatePickerButton';
import { useDuplicateMeal } from './_hooks/useDuplicateMeal/useDuplicateMeal';

vi.mock('../../_hooks/useMealFocusReturn/useMealFocusReturn', () => ({
	useMealFocusReturn: vi.fn(() => ({
		buttonRef: { current: null },
		returnFocus: vi.fn(),
	})),
}));
vi.mock('../MealDatePickerButton/MealDatePickerButton', () => ({
	MealDatePickerButton: vi.fn(() => null),
}));
vi.mock('./_hooks/useDuplicateMeal/useDuplicateMeal', () => ({
	useDuplicateMeal: vi.fn(() => ({ duplicateTo: vi.fn(), duplicating: false })),
}));

const meal = makeCalendarMeal({ id: 'borscht', date: '2026-09-24' });
const duplicateTo = vi.fn();
const returnFocus = vi.fn();

const pickerProps = () => {
	const props = vi.mocked(MealDatePickerButton).mock.lastCall?.[0];
	if (!props) throw new Error('MealDatePickerButton was not rendered.');
	return props;
};

const renderButton = () =>
	render(<DuplicateMealButton meal={meal} plannerId="planner-1" />);

describe('DuplicateMealButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMealFocusReturn).mockReturnValue({
			buttonRef: { current: null },
			returnFocus,
		});
		vi.mocked(useDuplicateMeal).mockReturnValue({
			duplicateTo,
			duplicating: false,
		});
	});

	it("copies the meal onto its own day when that's the day picked", () => {
		renderButton();

		pickerProps().onPick('2026-09-24');

		expect(duplicateTo).toHaveBeenCalledWith('2026-09-24');
	});

	it("sends focus to the meal's day once the bar goes away and the modal has closed", () => {
		renderButton();

		vi.mocked(useDuplicateMeal).mock.lastCall?.[0].returnFocus();

		expect(returnFocus).toHaveBeenCalledWith({
			date: '2026-09-24',
			fallbackDate: '2026-09-24',
		});
	});
});
