'use client';

import { type ReactNode, useCallback, useState } from 'react';

import { VisuallyHidden } from '@mantine/core';

import { AnnounceContext } from './AnnounceContext';

type Shown = { id: number; message: string };

/**
 * Gives `useAnnounce` a polite live region with nothing on screen. It isn't
 * heard while a modal is open, as with any live region outside the modal,
 * since the modal tells a screen reader to ignore the rest of the page.
 */
export function AnnounceProvider({ children }: { children: ReactNode }) {
	const [shown, setShown] = useState<Shown | null>(null);

	const announce = useCallback((message: string) => {
		setShown((previous) => ({ id: (previous?.id ?? 0) + 1, message }));
	}, []);

	return (
		<AnnounceContext.Provider value={announce}>
			{children}
			<VisuallyHidden>
				<output>
					{/* The key makes a repeat of the same words a new node, so it's read again. */}
					{shown && <span key={shown.id}>{shown.message}</span>}
				</output>
			</VisuallyHidden>
		</AnnounceContext.Provider>
	);
}
