import type { Page } from '../../_fixtures';

// The meal modal, found by the meal's name, which also checks that a screen reader announces it.
export const mealModal = (page: Page, name: string) =>
	page.getByRole('dialog', { name });

// Move to…'s picker, which a screen reader names after the button that opened it.
export const moveToPicker = (page: Page) =>
	page.getByRole('dialog', { name: 'Move to…' });
