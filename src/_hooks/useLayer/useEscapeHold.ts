'use client';

import { useHold } from './useHold';

/**
 * For content that acts on Esc before the layer it's in gets it, such as a
 * search box that clears on Esc. While `held`, Esc runs `onEscape` rather
 * than closing the layer. Content that handles Esc in a key handler on its own
 * element leaves out `onEscape`. Pass `true` only while Esc would do something
 * to the content, or Esc does nothing at all. With no layer around it, the
 * content gets Esc while no layer is open.
 */
export function useEscapeHold(held: boolean, onEscape?: () => void): void {
	useHold(held, 'escape', onEscape);
}
