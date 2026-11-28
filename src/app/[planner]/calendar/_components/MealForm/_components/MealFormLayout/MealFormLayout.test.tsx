import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { expectInDomOrder } from '#test';
import { useIsMobile } from '@/_hooks';

import { MealFormLayout } from './MealFormLayout';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('./_components/MealFormLayoutDesktop/MealFormLayoutDesktop', () => ({
	MealFormLayoutDesktop: vi.fn(() => <div data-testid="desktop" />),
}));
vi.mock('./_components/MealFormLayoutMobile/MealFormLayoutMobile', () => ({
	MealFormLayoutMobile: vi.fn(() => <div data-testid="mobile" />),
}));

const parts = {
	alert: null,
	meal: null,
	dishes: null,
	saved: null,
	footer: null,
};

describe('MealFormLayout', () => {
	it('shows the desktop layout above the footer', () => {
		render(<MealFormLayout {...parts} />);

		expect(screen.queryByTestId('mobile')).toBeNull();
		expectInDomOrder(['desktop', 'footer']);
	});

	it('shows the phone layout above the footer', () => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);
		render(<MealFormLayout {...parts} />);

		expect(screen.queryByTestId('desktop')).toBeNull();
		expectInDomOrder(['mobile', 'footer']);
	});
});
