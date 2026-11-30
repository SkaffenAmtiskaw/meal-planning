import { newId } from './newId';

/**
 * A copy of a stored item with a new id, such as a copied meal or dish, so a
 * change to the copy that finds it by id can't reach the original.
 */
export const withNewId = <T extends { _id: string }>(item: T): T => ({
	...item,
	_id: newId(),
});
