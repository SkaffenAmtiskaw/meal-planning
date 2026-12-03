import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { useCanWrite } from '@/app/[planner]/_components';

import { PhoneMealCardActions } from './PhoneMealCardActions';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

vi.mock(
	'#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps',
	() => ({ useEditMealButtonProps: vi.fn(() => ({})) }),
);

vi.mock('@/_components/PillButton', () => ({
	PillButton: vi.fn(({ children }) => (
		<button type="button">{children}</button>
	)),
}));

vi.mock('./_components/PhoneMealMoreButton/PhoneMealMoreButton', () => ({
	PhoneMealMoreButton: vi.fn(() => <button type="button">More</button>),
}));

const meal = makeCalendarMeal({ name: 'Dinner - Meatless' });

describe('PhoneMealCardActions', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('shows the actions to members who can write', () => {
		render(<PhoneMealCardActions meal={meal} />);

		expect(screen.getByRole('button', { name: 'Edit' })).toBeDefined();
		expect(screen.getByRole('button', { name: 'More' })).toBeDefined();
	});

	it('shows nothing to read-only members, including the more button', () => {
		vi.mocked(useCanWrite).mockReturnValueOnce(false);

		render(<PhoneMealCardActions meal={meal} />);

		expect(screen.queryByRole('button')).toBeNull();
	});
});
