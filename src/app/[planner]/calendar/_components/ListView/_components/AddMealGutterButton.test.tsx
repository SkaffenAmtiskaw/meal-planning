import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCanWrite } from '@/app/[planner]/_components';

import { AddMealGutterButton } from './AddMealGutterButton';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

describe('AddMealGutterButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('calls onClick when clicked', () => {
		const onClick = vi.fn();

		render(<AddMealGutterButton onClick={onClick} />);

		screen.getByRole('button').click();

		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it('is hidden from read-only members', () => {
		vi.mocked(useCanWrite).mockReturnValueOnce(false);

		render(<AddMealGutterButton onClick={vi.fn()} />);

		expect(screen.queryByRole('button')).toBeNull();
	});
});
