import type { SavedItem } from '@/_actions/library/types';
import { byId } from '@/_utils/byId';

/**
 * The name of the saved recipe or bookmark a dish links to. A meal can still
 * link one the planner has since deleted, which gets a plain label.
 */
export const savedItemName = (savedItems: SavedItem[], savedId: string) =>
	savedItems.find(byId(savedId))?.name ?? 'Saved recipe';
