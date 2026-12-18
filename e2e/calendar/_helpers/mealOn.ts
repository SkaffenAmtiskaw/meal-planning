import type { DateTime } from 'luxon';

import { newId } from '#factories/id';

interface Dish {
	name: string;
	source?: { url: string };
}

// A calendar holding one meal on the date, for openPlannerCalendar's calendar override. The meal has no dishes unless a spec needs some.
export const mealOn = (
	date: DateTime<true>,
	name: string,
	dishes: Dish[] = [],
) => [
	{
		date: date.toISODate(),
		meals: [
			{
				_id: newId(),
				name,
				dishes: dishes.map((dish) => ({ _id: newId(), ...dish })),
			},
		],
	},
];
