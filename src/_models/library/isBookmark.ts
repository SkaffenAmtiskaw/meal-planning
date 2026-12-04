import type { BookmarkInterface } from './bookmark.types';
import type { RecipeInterface } from './recipe.types';

// Only a bookmark has a url, so stored items need no kind of their own.
export const isBookmark = (
	item: RecipeInterface | BookmarkInterface,
): item is BookmarkInterface => 'url' in item;
