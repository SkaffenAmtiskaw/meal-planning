import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { MoveMealButton } from './MoveMealButton';

import { useMoveMeal } from '../../_hooks/useMoveMeal/useMoveMeal';
import { MealDatePickerButton } from '../MealDatePickerButton/MealDatePickerButton';

vi.mock('../MealDatePickerButton/MealDatePickerButton', () => ({
	MealDatePickerButton: vi.fn(({ ref }) => (
		<button ref={ref} type="button">
			Move to…
		</button>
	)),
}));
vi.mock('../../_hooks/useMoveMeal/useMoveMeal', () => ({
	useMoveMeal: vi.fn(() => ({ moveTo: vi.fn(), moving: false })),
}));

const meal = makeCalendarMeal({ id: 'dinner', date: '2026-09-24' });
const moveTo = vi.fn();

const pickerProps = () => {
	const props = vi.mocked(MealDatePickerButton).mock.lastCall?.[0];
	if (!props) throw new Error('MealDatePickerButton was not rendered.');
	return props;
};

const returnFocus = () => {
	const options = vi.mocked(useMoveMeal).mock.lastCall?.[0];
	if (!options) throw new Error('useMoveMeal was not called.');
	return options.returnFocus;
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
			expect.objectContaining({ plannerId: 'planner-1', mealId: 'dinner' }),
		);
	});

	it('moves the meal from its date to the day picked', () => {
		renderButton();

		pickerProps().onPick('2026-09-25');

		expect(moveTo).toHaveBeenCalledWith('2026-09-24', '2026-09-25');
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

	it('sends focus back to Move to… while the modal is open', () => {
		const { getByRole } = renderButton();

		returnFocus()({ date: '2026-09-25', fallbackDate: '2026-09-24' });

		expect(document.activeElement).toBe(
			getByRole('button', { name: 'Move to…' }),
		);
	});

	it('sends focus nowhere once the modal has closed', () => {
		const { unmount } = renderButton();
		const sendFocus = returnFocus();
		unmount();

		expect(() =>
			sendFocus({ date: '2026-09-25', fallbackDate: '2026-09-24' }),
		).not.toThrow();
		expect(document.activeElement).toBe(document.body);
	});
});
