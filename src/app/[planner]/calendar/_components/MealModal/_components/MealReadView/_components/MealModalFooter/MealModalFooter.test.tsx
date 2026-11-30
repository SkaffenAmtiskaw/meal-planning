import { render, screen } from '@testing-library/react';
import { describe, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { it } from '#test';
import { useCanWrite } from '@/app/[planner]/_components';

import { MealModalFooter } from './MealModalFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);
vi.mock('./_components/MoveMealButton/MoveMealButton', () => ({
	MoveMealButton: vi.fn(() => <button type="button">Move to…</button>),
}));
vi.mock('./_components/DuplicateMealButton/DuplicateMealButton', () => ({
	DuplicateMealButton: vi.fn(() => <button type="button">Duplicate…</button>),
}));

describe('MealModalFooter', () => {
	it.byAccessLevels(
		'offers Move to… and Duplicate… to members who can change the planner',
		({ accessLevel, expect }) => {
			vi.mocked(useCanWrite).mockReturnValue(accessLevel !== 'read');

			render(
				<MealModalFooter
					meal={makeCalendarMeal({ date: '2026-11-29' })}
					plannerId="planner-1"
				/>,
			);

			expect(screen.queryByRole('button', { name: 'Move to…' }))
				.atMinLevel('write')
				.toBeTruthy();
			expect(screen.queryByRole('button', { name: 'Duplicate…' }))
				.atMinLevel('write')
				.toBeTruthy();
		},
	);
});
