import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DishesHeading } from './DishesHeading';

import { formatDishCount } from '../_utils/formatDishCount';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_components', () => ({
	SectionLabel: vi.fn(({ children }) => <div>{children}</div>),
}));
vi.mock('../_utils/formatDishCount', () => ({
	formatDishCount: vi.fn(() => '4 dishes'),
}));

describe('DishesHeading', () => {
	it('shows the count of dishes it is given', () => {
		render(<DishesHeading count={4} />);

		expect(vi.mocked(formatDishCount)).toHaveBeenCalledWith(4);
		expect(screen.getByText('4 dishes')).toBeDefined();
	});
});
