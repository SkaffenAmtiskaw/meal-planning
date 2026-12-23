'use client';

import { useHold } from './useHold';

/**
 * For content that decides what closing its layer means, such as a form that
 * asks before throwing away edits. While `active`, Esc and a click outside run
 * `onClose` rather than closing the layer. An Esc hold in the content still
 * takes Esc first.
 */
export function useCloseOverride(active: boolean, onClose: () => void): void {
	useHold(active, 'close', onClose);
}
