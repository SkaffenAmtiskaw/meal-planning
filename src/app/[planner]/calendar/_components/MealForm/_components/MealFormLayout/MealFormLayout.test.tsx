import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useIsMobile } from '@/_hooks';

import { MealFormLayout } from './MealFormLayout';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const parts = {
	alert: <div data-testid="alert" />,
	meal: <div data-testid="meal" />,
	dishes: <div data-testid="dishes" />,
	saved: <div data-testid="saved" />,
	footer: <div data-testid="footer-content" />,
};

// The DOM order is the Tab order, so the footer must come after the layout above it.
const expectBefore = (firstId: string, secondId: string) => {
	expect(
		screen
			.getByTestId(firstId)
			.compareDocumentPosition(screen.getByTestId(secondId)) &
			Node.DOCUMENT_POSITION_FOLLOWING,
	).toBeTruthy();
};

describe('MealFormLayout', () => {
	it('shows the desktop layout, with its Saved recipes column, above the footer', () => {
		render(<MealFormLayout {...parts} />);

		expect(screen.getByTestId('saved-column')).toBeDefined();
		expectBefore('saved-column', 'footer');
	});

	it('shows the phone layout, with no Saved recipes column, above the footer', () => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);
		render(<MealFormLayout {...parts} />);

		expect(screen.queryByTestId('saved-column')).toBeNull();
		expectBefore('dishes-column', 'footer');
	});
});
