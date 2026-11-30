import 'server-only';

import { getPlanner } from '@/_actions/planner/getPlanner';
import { byId } from '@/_utils/byId';

export const getSavedItem = async (plannerId: string, itemId: string) => {
	const planner = await getPlanner(plannerId);

	const item = planner.saved.find(byId(itemId));

	if (!item) {
		throw new Error(`Item ${itemId} not found in planner ${plannerId}`);
	}

	return item;
};
