import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ActionBar } from './ActionBar';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('ActionBar', () => {
	it('draws nothing while both places are empty', () => {
		const { container } = render(<ActionBar left={false} />);

		expect(container.innerHTML).toBe('');
	});

	it('draws the bar when one place holds something', () => {
		render(<ActionBar right={<button type="button">Edit meal</button>} />);

		expect(screen.getByRole('button', { name: 'Edit meal' })).toBeDefined();
	});
});
