import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DishNote } from './DishNote';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('DishNote', () => {
	it('shows a note in full, keeping its line breaks', () => {
		const note = `Start at 6:15\nKeep it mild ${'x'.repeat(1200)}`;

		const { container } = render(<DishNote note={note} />);

		expect(container.textContent).toBe(note);
	});

	it('draws nothing for a dish with no note', () => {
		const { container } = render(<DishNote />);

		expect(container.firstChild).toBeNull();
	});
});
