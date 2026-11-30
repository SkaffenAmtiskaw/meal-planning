import 'server-only';

import { planners } from '@/_models/database/planners';

/**
 * Makes sure a planner has a day for the date, creating it empty if it's missing. A day another request has just
 * made counts as there. Resolves to false if the planner doesn't exist. Throws if a write fails, so the caller
 * decides what to report.
 */
export const ensureDay = async (
	plannerId: string,
	date: string,
): Promise<boolean> => {
	// A day's date is unique within a planner, so the day goes in only if no day has that date.
	const added = await planners.updateOne(
		{ _id: plannerId, 'calendar.date': { $ne: date } },
		{ $push: { calendar: { date, meals: [] } } },
	);
	if (added.matchedCount > 0) return true;
	// Nothing matched: either the day is already there, or there's no such planner.
	return (await planners.countDocuments({ _id: plannerId })) > 0;
};
