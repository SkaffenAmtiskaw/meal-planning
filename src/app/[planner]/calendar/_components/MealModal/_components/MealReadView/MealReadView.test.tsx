import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';

import { MealReadView } from './MealReadView';

import { MealReadFooter } from './_components/MealReadFooter/MealReadFooter';
import { useOpenNote } from './_hooks/useOpenNote/useOpenNote';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('./_components/MealModalHeader/MealModalHeader', () => ({
	MealModalHeader: vi.fn(() => null),
}));
vi.mock('./_components/MealModalDishList/MealModalDishList', () => ({
	MealModalDishList: vi.fn(() => null),
}));
vi.mock('./_components/MealReadFooter/MealReadFooter', () => ({
	MealReadFooter: vi.fn(() => null),
}));
vi.mock('./_hooks/useOpenNote/useOpenNote', () => ({
	useOpenNote: vi.fn(() => ({ draft: null })),
}));

describe('MealReadView', () => {
	it('hands the note being typed on when editing begins', () => {
		const draft = { dishId: 'dish-1', text: 'less salt' };
		vi.mocked(useOpenNote).mockReturnValueOnce({
			draft,
			closedDishId: null,
			openNote: vi.fn(),
			setText: vi.fn(),
			closeNote: vi.fn(),
		});
		const onEdit = vi.fn();
		render(
			<MealReadView
				meal={makeCalendarMeal({ date: '2026-11-29' })}
				plannerId="planner-1"
				onClose={vi.fn()}
				onEdit={onEdit}
				focusEdit={false}
			/>,
		);

		vi.mocked(MealReadFooter).mock.lastCall?.[0].onEdit();

		expect(onEdit).toHaveBeenCalledWith(draft);
	});
});
