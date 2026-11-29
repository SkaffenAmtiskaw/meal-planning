import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { MoveMealButton } from './MoveMealButton';

import { MealDatePickerButton } from '../MealDatePickerButton/MealDatePickerButton';

vi.mock('../MealDatePickerButton/MealDatePickerButton', () => ({
	MealDatePickerButton: vi.fn(() => null),
}));

describe('MoveMealButton', () => {
	it('renders (coverage only, no logic)', () => {
		render(<MoveMealButton meal={makeCalendarMeal({ date: '2026-11-29' })} />);

		// A pick saves nothing until moving a meal is built, so this only runs it.
		vi.mocked(MealDatePickerButton).mock.lastCall?.[0].onPick('2026-11-30');
	});
});
