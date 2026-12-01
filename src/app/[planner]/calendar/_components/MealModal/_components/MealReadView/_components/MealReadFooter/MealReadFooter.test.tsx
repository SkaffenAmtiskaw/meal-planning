import { fireEvent, render, screen } from '@testing-library/react';
import { describe, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { it } from '#test';
import { useCanWrite } from '@/app/[planner]/_components';

import { MealReadFooter } from './MealReadFooter';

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

const props = {
	meal: makeCalendarMeal({ date: '2026-11-29' }),
	plannerId: 'planner-1',
	onEdit: vi.fn(),
	focusEdit: false,
};

describe('MealReadFooter', () => {
	it.byAccessLevels(
		'offers Move to…, Duplicate… and Edit meal to members who can change the planner',
		({ accessLevel, expect }) => {
			vi.mocked(useCanWrite).mockReturnValue(accessLevel !== 'read');

			render(<MealReadFooter {...props} />);

			expect(screen.queryByRole('button', { name: 'Move to…' }))
				.atMinLevel('write')
				.toBeTruthy();
			expect(screen.queryByRole('button', { name: 'Duplicate…' }))
				.atMinLevel('write')
				.toBeTruthy();
			expect(screen.queryByRole('button', { name: 'Edit meal' }))
				.atMinLevel('write')
				.toBeTruthy();
		},
	);

	it('starts editing from Edit meal', ({ expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		const onEdit = vi.fn();
		render(<MealReadFooter {...props} onEdit={onEdit} />);

		fireEvent.click(screen.getByRole('button', { name: 'Edit meal' }));

		expect(onEdit).toHaveBeenCalledTimes(1);
	});

	it.for([
		true,
		false,
	])('puts focus on Edit meal only when coming back from editing (%s)', (focusEdit, {
		expect,
	}) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		render(<MealReadFooter {...props} focusEdit={focusEdit} />);

		expect(
			screen.getByRole('button', { name: 'Edit meal' }) ===
				document.activeElement,
		).toBe(focusEdit);
	});
});
