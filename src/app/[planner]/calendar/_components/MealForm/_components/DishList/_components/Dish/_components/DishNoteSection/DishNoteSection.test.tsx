import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { makeDish } from '#builders/dish';
import { useMealFormContext } from '#calendar/_components/_hooks/useMealForm';
import { useDish } from '#calendar/_components/MealForm/_components/DishList/_hooks/useDish';

import { DishNoteSection } from './DishNoteSection';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock(
	'#calendar/_components/MealForm/_components/DishList/_hooks/useDish',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_components/DishList/_hooks/useDish'
		),
);

describe('DishNoteSection', () => {
	it("binds the note field to its dish's note", () => {
		const form = useMealFormContext();
		vi.mocked(useMealFormContext).mockReturnValue(form);
		vi.mocked(useDish).mockReturnValue(makeDish({ index: 1 }));
		render(<DishNoteSection noteRef={{ current: null }} />);

		expect(form.getInputProps).toHaveBeenCalledWith('dishes.1.note');
	});
});
