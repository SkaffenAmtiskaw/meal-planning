import type { DateTime } from 'luxon';

import { newId } from '#factories/id';

// A calendar day holding a meal with no dishes for each name, in order, for openPlannerCalendar's calendar override.
export const mealsOnDay = (date: DateTime<true>, names: string[]) => ({
	date: date.toISODate(),
	meals: names.map((name) => ({ _id: newId(), name, dishes: [] })),
});
