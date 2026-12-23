import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import { usePathname, useRouter } from 'next/navigation';

import { useCanWrite } from '@/app/[planner]/_components';

import { AddItemDropdown } from './AddItemDropdown';

vi.mock('next/navigation', async () => await import('#mocks/next/navigation'));

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

// The menu's items show without opening it, as Mantine's mock draws them.
vi.mock('@/_components/DropdownMenu', async () => ({
	DropdownMenu: (await import('#mocks/@mantine/core')).Menu,
}));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

describe('add item dropdown', () => {
	const mockPush = vi.fn();

	beforeAll(() => {
		const defaultRouter = vi.mocked(useRouter)();
		vi.mocked(useRouter).mockReturnValue({
			...defaultRouter,
			push: mockPush,
		});
		vi.mocked(usePathname).mockReturnValue('/jafar-planner/recipes');
	});

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCanWrite).mockReturnValue(true);
	});

	test('clicking bookmark navigates to the add bookmark URL', () => {
		render(<AddItemDropdown />);

		fireEvent.click(screen.getByTestId('add-bookmark'));

		expect(mockPush).toHaveBeenCalledWith(
			'/jafar-planner/recipes?status=add&type=bookmark',
		);
	});

	test('clicking recipe navigates to the add recipe URL', () => {
		render(<AddItemDropdown />);

		fireEvent.click(screen.getByTestId('add-recipe'));

		expect(mockPush).toHaveBeenCalledWith(
			'/jafar-planner/recipes?status=add&type=recipe',
		);
	});

	test('does not render when user has read-only access', () => {
		vi.mocked(useCanWrite).mockReturnValue(false);

		render(<AddItemDropdown />);

		expect(screen.queryByTestId('add-bookmark')).toBeNull();
		expect(screen.queryByTestId('add-recipe')).toBeNull();
	});

	test('renders when user has write access', () => {
		render(<AddItemDropdown />);

		expect(screen.getByTestId('add-bookmark')).not.toBeNull();
		expect(screen.getByTestId('add-recipe')).not.toBeNull();
	});
});
