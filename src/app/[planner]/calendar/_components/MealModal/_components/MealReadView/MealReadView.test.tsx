import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { MealReadView } from './MealReadView';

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
	useOpenNote: vi.fn(),
}));

describe('MealReadView', () => {
	it('renders (coverage only, no logic)', () => {
		render(
			<MealReadView
				meal={makeCalendarMeal({ date: '2026-11-29' })}
				plannerId="planner-1"
				onClose={vi.fn()}
			/>,
		);
	});
});
