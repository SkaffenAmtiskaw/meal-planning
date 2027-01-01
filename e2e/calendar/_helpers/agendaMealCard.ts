import type { Page } from '../../_fixtures';

// The cards of the agenda under the phone month grid, in order. The grid marks meals with dots, so every meal card on the page is the agenda's.
export const agendaMealCards = (page: Page) => page.getByTestId('meal-card');

/**
 * A meal's card on the agenda. A meal card has no role or name, so a screen
 * reader hears nothing when focus lands on one, and a spec finds the card by
 * its test id to check focus on it.
 */
export const agendaMealCard = (page: Page, meal: string) =>
	agendaMealCards(page).filter({ hasText: meal });
