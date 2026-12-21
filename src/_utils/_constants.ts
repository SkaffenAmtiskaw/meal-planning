/**
 * Browsers round a scroll position to a whole pixel, so a measured item can sit
 * up to this far from where it was scrolled to. Code that measures a scroll
 * region allows the same amount, so it agrees on which item is at the top.
 */
export const SCROLL_ROUNDING_PX = 1;
