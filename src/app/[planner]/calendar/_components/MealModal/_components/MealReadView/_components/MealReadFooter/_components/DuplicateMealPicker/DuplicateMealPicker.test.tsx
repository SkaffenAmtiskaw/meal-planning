import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MealDatePickerLayer } from '#calendar/_components/MealDatePickerLayer/MealDatePickerLayer';
import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { DuplicateMealPicker } from './DuplicateMealPicker';

import { useDuplicateMeal } from './_hooks/useDuplicateMeal/useDuplicateMeal';

vi.mock(
	'#calendar/_components/MealDatePickerLayer/MealDatePickerLayer',
	() => ({
		MealDatePickerLayer: vi.fn(() => null),
	}),
);
vi.mock('./_hooks/useDuplicateMeal/useDuplicateMeal', () => ({
	useDuplicateMeal: vi.fn(() => ({ duplicateTo: vi.fn(), duplicating: false })),
}));

const meal = makeCalendarMeal({ id: 'borscht', date: '2026-09-24' });
const duplicateTo = vi.fn();
const returnFocus = vi.fn();
const renderTrigger = vi.fn(() => <button type="button">Duplicate…</button>);

const layerProps = () => {
	const props = vi.mocked(MealDatePickerLayer).mock.lastCall?.[0];
	if (!props) throw new Error('MealDatePickerLayer was not rendered.');
	return props;
};

const renderPicker = () =>
	render(
		<DuplicateMealPicker
			meal={meal}
			plannerId="planner-1"
			returnFocus={returnFocus}
			renderTrigger={renderTrigger}
		/>,
	);

describe('DuplicateMealPicker', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useDuplicateMeal).mockReturnValue({
			duplicateTo,
			duplicating: false,
		});
	});

	it("copies the meal onto its own day when that's the day picked", () => {
		renderPicker();

		layerProps().onPick('2026-09-24');

		expect(duplicateTo).toHaveBeenCalledWith('2026-09-24');
	});

	it("gives the copy the caller's focus return", () => {
		renderPicker();

		expect(useDuplicateMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			returnFocus,
		});
	});

	it.for([
		true,
		false,
	])("tells the caller's button whether the copy is saving (%s)", (duplicating) => {
		vi.mocked(useDuplicateMeal).mockReturnValue({ duplicateTo, duplicating });
		renderPicker();
		const onClick = vi.fn();

		layerProps().renderTrigger({ opened: false, onClick });

		expect(renderTrigger).toHaveBeenCalledWith({
			opened: false,
			onClick,
			busy: duplicating,
		});
	});
});
