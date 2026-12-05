import { describe, expect, it } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';

import { getMealNeighbours } from './getMealNeighbours';

const breakfast = makeCalendarMeal({ id: 'breakfast', name: 'Breakfast' });
const lunch = makeCalendarMeal({ id: 'lunch', name: 'Lunch' });
const dinner = makeCalendarMeal({ id: 'dinner', name: 'Dinner - Meatless' });
const day = [breakfast, lunch, dinner];

describe('getMealNeighbours', () => {
	it('gives the first meal of the day only the meal after it', () => {
		expect(getMealNeighbours(day, 'breakfast')).toEqual({
			before: undefined,
			after: lunch,
		});
	});

	it('gives a middle meal the meals on both sides', () => {
		expect(getMealNeighbours(day, 'lunch')).toEqual({
			before: breakfast,
			after: dinner,
		});
	});

	it('gives the last meal of the day only the meal before it', () => {
		expect(getMealNeighbours(day, 'dinner')).toEqual({
			before: lunch,
			after: undefined,
		});
	});

	it('gives the only meal of the day neither', () => {
		expect(getMealNeighbours([lunch], 'lunch')).toEqual({
			before: undefined,
			after: undefined,
		});
	});
});
