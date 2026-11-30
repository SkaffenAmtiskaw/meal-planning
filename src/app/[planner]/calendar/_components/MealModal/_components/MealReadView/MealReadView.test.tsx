import { render, screen } from '@testing-library/react';
import { describe, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { it } from '#test';
import { useCanWrite } from '@/app/[planner]/_components';

import { MealReadView } from './MealReadView';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);
vi.mock('./_components/MealModalHeader/MealModalHeader', () => ({
	MealModalHeader: vi.fn(() => null),
}));
vi.mock('./_components/MealModalDishList/MealModalDishList', () => ({
	MealModalDishList: vi.fn(() => null),
}));
vi.mock('../MoveMealButton/MoveMealButton', () => ({
	MoveMealButton: vi.fn(() => <button type="button">Move to…</button>),
}));

describe('MealReadView', () => {
	it.byAccessLevels(
		'offers Move to… to members who can change the planner',
		({ accessLevel, expect }) => {
			vi.mocked(useCanWrite).mockReturnValue(accessLevel !== 'read');

			render(
				<MealReadView
					meal={makeCalendarMeal({ date: '2026-11-29' })}
					plannerId="planner-1"
					onClose={vi.fn()}
				/>,
			);

			expect(screen.queryByRole('button', { name: 'Move to…' }))
				.atMinLevel('write')
				.toBeTruthy();
		},
	);
});
