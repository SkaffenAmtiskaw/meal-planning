import { describe, expect, it } from 'vitest';

import { makeDishValues, makeMealValues } from '#builders/dish';

import { withNoteDraft } from './withNoteDraft';

const values = makeMealValues({
	dishes: [
		makeDishValues({ _id: 'dish-1', key: 'dish-1', note: 'Mild' }),
		makeDishValues({ _id: 'dish-2', key: 'dish-2', note: '' }),
	],
});

describe('withNoteDraft', () => {
	it('leaves the values as they are with no note being typed', () => {
		expect(withNoteDraft(values, null)).toBe(values);
	});

	it("puts the typed text in its dish's note, in place of the stored one", () => {
		const result = withNoteDraft(values, {
			dishId: 'dish-1',
			text: 'less salt',
		});

		expect(result.dishes.map((dish) => dish.note)).toEqual(['less salt', '']);
	});

	it("leaves every note as it is when the typed note's dish isn't there", () => {
		const result = withNoteDraft(values, { dishId: 'gone', text: 'less salt' });

		expect(result.dishes.map((dish) => dish.note)).toEqual(['Mild', '']);
	});
});
