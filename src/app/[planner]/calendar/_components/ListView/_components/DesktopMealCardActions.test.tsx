import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { useCanWrite } from '@/app/[planner]/_components';

import { DesktopMealCardActions } from './DesktopMealCardActions';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

vi.mock(
	'#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps',
	() => ({ useEditMealButtonProps: vi.fn(() => ({})) }),
);

const meal = makeCalendarMeal({ name: 'Dinner - Meatless' });

describe('DesktopMealCardActions', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('shows the actions to members who can write', () => {
		render(<DesktopMealCardActions meal={meal} />);

		expect(screen.getByRole('button', { name: 'Edit' })).toBeDefined();
	});

	it('shows nothing to read-only members', () => {
		vi.mocked(useCanWrite).mockReturnValueOnce(false);

		render(<DesktopMealCardActions meal={meal} />);

		expect(screen.queryByRole('button')).toBeNull();
	});
});
