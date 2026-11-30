import 'server-only';

import { type DishInterface, isSavedItemId } from '@/_models/calendar';
import { planners } from '@/_models/database/planners';
import { reportError } from '@/_reporting/reportError';
import { catchify } from '@/_utils/catchify';

/**
 * A failed stamp is reported, not thrown: the meal is stored by then, so the failure only leaves its recipes
 * where they were in Recently used.
 */
export const markSavedItemsUsed = async (
	plannerId: string,
	dishes: DishInterface[],
): Promise<void> => {
	const savedIds = dishes.flatMap(({ source }) =>
		isSavedItemId(source) ? [source] : [],
	);
	if (savedIds.length === 0) return;

	const [, error] = await catchify(() =>
		planners.updateOne(
			{ _id: plannerId },
			{ $set: { 'saved.$[item].lastUsedAt': new Date() } },
			{ arrayFilters: [{ 'item._id': { $in: savedIds } }] },
		),
	);
	if (error) await reportError(error);
};
