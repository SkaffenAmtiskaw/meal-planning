'use client';

import type { ReactElement } from 'react';

import { Snackbar } from './Snackbar';
import { useSnackbarSlot } from './useSnackbarSlot';

// Where the bar draws while this slot is the innermost one open.
export function SnackbarSlot(): ReactElement | null {
	const slot = useSnackbarSlot();
	return slot && <Snackbar {...slot} />;
}
