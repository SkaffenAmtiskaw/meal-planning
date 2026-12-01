import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeDishValues } from '#fixtures/dish';

import { isBlankDish } from './isBlankDish';
import { isNamelessDish } from './isNamelessDish';

vi.mock(
	'./isBlankDish',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm/isBlankDish'
		),
);

describe('isNamelessDish', () => {
	beforeEach(() => {
		vi.mocked(isBlankDish).mockReturnValue(false);
	});

	it.each([
		'',
		'  ',
	])('is nameless with something in it but no name (%j)', (name) => {
		expect(isNamelessDish(makeDishValues({ name, note: 'Buy rolls' }))).toBe(
			true,
		);
	});

	it('is not nameless with a name', () => {
		expect(isNamelessDish(makeDishValues({ name: 'Soup' }))).toBe(false);
	});

	it('is not nameless while blank, as a save drops a blank row', () => {
		vi.mocked(isBlankDish).mockReturnValue(true);

		expect(isNamelessDish(makeDishValues())).toBe(false);
	});
});
