import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCanWrite } from '@/app/[planner]/_components';

import { AddMealRow } from './AddMealRow';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

describe('AddMealRow', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('calls onClick when clicked', () => {
		const onClick = vi.fn();

		render(<AddMealRow onClick={onClick} />);

		screen.getByRole('button', { name: 'Add meal' }).click();

		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it('is hidden from read-only members', () => {
		vi.mocked(useCanWrite).mockReturnValueOnce(false);

		render(<AddMealRow onClick={vi.fn()} />);

		expect(screen.queryByRole('button')).toBeNull();
	});
});
