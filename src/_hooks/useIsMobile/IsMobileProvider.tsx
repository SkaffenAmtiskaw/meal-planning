'use client';

import type { ReactNode } from 'react';

import { useMantineTheme } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import { IsMobileContext } from './IsMobileContext';

type Props = {
	/**
	 * Whether the server guessed, from the request's user agent, that the
	 * viewer is on a phone. Client Components can't read the request, so the
	 * root layout passes the guess in.
	 */
	guess: boolean;
	children: ReactNode;
};

/**
 * Tells the page whether the window is below Mantine's `sm` breakpoint. It
 * starts from the server's guess, so the browser's first render draws the same
 * layout the server did, then follows the window once the browser measures it.
 *
 * The whole app shares this one listener, so when the window crosses the
 * breakpoint every phone-or-desktop layout switches in a single render.
 */
export const IsMobileProvider = ({ guess, children }: Props) => {
	const theme = useMantineTheme();
	const isMobile = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`, guess);

	return (
		<IsMobileContext.Provider value={isMobile}>
			{children}
		</IsMobileContext.Provider>
	);
};
