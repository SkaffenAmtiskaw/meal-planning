import type { DateTime } from 'luxon';

import { newId } from '#factories/id';

import {
	type BrowserContext,
	expect,
	type Locator,
	type Page,
} from '../../_fixtures';
import { openPlannerCalendar } from '../../_helpers/openPlannerCalendar';
import { recipePath } from '../../_helpers/plannerPaths';

// It has both kinds of linked dish, so a spec checks that each one links where it should.
export const LINKED_MEAL = {
	name: "Persephone's Spring Supper",
	description: 'Six seeds, and not one more',
	urlDish: 'Asphodel Greens',
	sourceUrl: 'https://example.com/asphodel-greens',
	recipeDish: 'Demeter Harvest Loaf',
};

// Returns the recipe dish's page, because its path holds the planner's id, which is only made as the planner is seeded.
export const openCalendarWithLinkedMeal = async (
	page: Page,
	context: BrowserContext,
	date: DateTime<true>,
) => {
	const recipeId = newId();
	const planner = await openPlannerCalendar(page, context, {
		saved: [
			{
				_id: recipeId,
				name: LINKED_MEAL.recipeDish,
				ingredients: ['wheat', 'honey'],
				instructions: ['Bake until the fields turn gold'],
			},
		],
		calendar: [
			{
				date: date.toISODate(),
				meals: [
					{
						_id: newId(),
						name: LINKED_MEAL.name,
						description: LINKED_MEAL.description,
						dishes: [
							{
								_id: newId(),
								name: LINKED_MEAL.urlDish,
								source: { url: LINKED_MEAL.sourceUrl },
							},
							{ _id: newId(), name: LINKED_MEAL.recipeDish, source: recipeId },
						],
					},
				],
			},
		],
	});

	return recipePath(planner._id, recipeId);
};

// The meal modal and the phone agenda card show the meal the same way, so their specs share this check.
export const expectLinkedMeal = async (where: Locator, recipeHref: string) => {
	await expect(where.getByText(LINKED_MEAL.description)).toBeVisible();
	await expect(
		where.getByRole('link', { name: LINKED_MEAL.urlDish }),
	).toHaveAttribute('href', LINKED_MEAL.sourceUrl);
	await expect(
		where.getByRole('link', { name: LINKED_MEAL.recipeDish }),
	).toHaveAttribute('href', recipeHref);
};
