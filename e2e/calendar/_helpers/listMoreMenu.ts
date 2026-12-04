import type { Locator, Page } from '../../_fixtures';

// A list card's ⋯ button, found by its spoken name, which names the meal. Pass a day to find it only there.
export const moreButton = (where: Page | Locator, mealName: string) =>
	where.getByRole('button', { name: `More actions for ${mealName}` });
