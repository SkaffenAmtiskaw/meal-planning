import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useSnackbarSlot } from './useSnackbarSlot';

describe('useSnackbarSlot', () => {
	// A slot inside SnackbarProvider is covered by SnackbarProvider.test.tsx.
	it('gives nothing to draw outside a SnackbarProvider', () => {
		const { result } = renderHook(() => useSnackbarSlot());

		expect(result.current).toBeNull();
	});
});
