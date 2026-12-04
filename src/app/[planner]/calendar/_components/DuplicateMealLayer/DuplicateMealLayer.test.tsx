import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useDuplicateMeal } from '#calendar/_components/_hooks/useDuplicateMeal/useDuplicateMeal';
import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { DatePickerLayer } from '@/_components';

import { DuplicateMealLayer } from './DuplicateMealLayer';

vi.mock('@/_components', () => ({ DatePickerLayer: vi.fn(() => null) }));
vi.mock(
	'#calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps',
	() => ({ useMealDatePickerProps: vi.fn(() => ({ title: 'Duplicate to' })) }),
);
vi.mock(
	'#calendar/_components/_hooks/useDuplicateMeal/useDuplicateMeal',
	() => ({
		useDuplicateMeal: vi.fn(() => ({
			duplicateTo: vi.fn(),
			duplicating: false,
		})),
	}),
);

const meal = makeCalendarMeal({ id: 'borscht', date: '2026-09-24' });
const duplicateTo = vi.fn();

describe('DuplicateMealLayer', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useDuplicateMeal).mockReturnValue({
			duplicateTo,
			duplicating: false,
		});
	});

	it("copies the meal onto its own day when that's the day picked", () => {
		render(
			<DuplicateMealLayer
				meal={meal}
				plannerId="planner-1"
				returnFocus={vi.fn()}
				opened
				onClose={vi.fn()}
				anchor={<button type="button">More</button>}
			/>,
		);

		vi.mocked(DatePickerLayer).mock.lastCall?.[0].onChange('2026-09-24');

		expect(duplicateTo).toHaveBeenCalledWith('2026-09-24');
	});
});
