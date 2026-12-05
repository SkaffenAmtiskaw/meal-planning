import type { ReactNode } from 'react';

/**
 * What the sheet shows at its top and what a screen reader calls it. A title
 * draws the usual header, with the title and a Close button, and names the
 * sheet. A header of the caller's own has no title to name the sheet by, so it
 * comes with a name.
 */
export type BottomSheetNaming =
	| { title: string; header?: never; label?: never }
	| { title?: never; header: ReactNode; label: string };
