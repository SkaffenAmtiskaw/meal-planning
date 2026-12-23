/**
 * Shared mock for `ModalShellHeader`, for a test that mocks `@/_components`.
 *
 * Usage, with the other parts of `@/_components` the test needs:
 *   vi.mock('@/_components', async () => ({
 *     ...(await import('#mocks/@/_components/ModalShellHeader')),
 *     ...(await import('#mocks/@/_components/ModalShell')),
 *   }));
 *
 * It draws what it's given above and below the title, the below part in
 * `data-testid="header-below"`, and, given `onClose`, a Close button that calls
 * it.
 */

import { vi } from 'vitest';

import type { ReactNode } from 'react';

export const ModalShellHeader = vi.fn(
	({
		above,
		below,
		onClose,
	}: {
		above?: ReactNode;
		below?: ReactNode;
		onClose?: () => void;
	}) => (
		<div>
			{above}
			<div data-testid="header-below">{below}</div>
			{onClose && (
				<button type="button" onClick={onClose}>
					Close
				</button>
			)}
		</div>
	),
);
