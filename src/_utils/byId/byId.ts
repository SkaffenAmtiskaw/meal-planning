/**
 * Matches the item with the id, for the array method the lookup needs:
 * `items.find(byId(id))`, `items.some(byId(id))` or `items.findIndex(byId(id))`.
 * A stored document's id is its `_id`; a shape built for the browser may name
 * it `id`.
 */
export const byId =
	(id: string) =>
	(item: { _id: string } | { id: string }): boolean =>
		('_id' in item ? item._id : item.id) === id;
