'use client';

import { useHold } from './useHold';

/**
 * For content a stray click mustn't throw away, such as a note being edited:
 * while `held`, a click outside the layer it's in doesn't close the layer.
 */
export function useOutsideClickHold(held: boolean): void {
	useHold(held, 'outsideClick');
}
