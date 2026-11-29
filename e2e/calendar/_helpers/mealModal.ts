import type { Page } from '../../_fixtures';

// The meal modal, found by the meal's name, which also checks that a screen reader announces it.
export const mealModal = (page: Page, name: string) =>
	page.getByRole('dialog', { name });
