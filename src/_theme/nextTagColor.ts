import { TAG_COLOR_NAMES } from './colors';
import type { TagColor } from './types';

/** The colour a planner's next tag gets, given how many tags it already has. */
export const nextTagColor = (tagCount: number): TagColor =>
	TAG_COLOR_NAMES[tagCount % TAG_COLOR_NAMES.length];
