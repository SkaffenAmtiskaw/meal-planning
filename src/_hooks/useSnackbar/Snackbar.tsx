'use client';

import type { ReactElement } from 'react';

import { Bar } from './Bar';
import type { SnackbarProps } from './types';
import classes from './Snackbar.module.css';

/**
 * The bar at the bottom of the screen. Its live regions stay in the page while
 * no message shows, so a screen reader reads out each new one: politely for a
 * success, at once for a failure.
 */
export function Snackbar({
	barRef,
	shown,
	announce,
	busy,
	onPress,
	onDismiss,
}: SnackbarProps): ReactElement {
	// The key makes Try again's repeat of the same text a new message, so it's read out again.
	const bar = shown && (
		<Bar
			key={shown.id}
			shown={shown}
			announce={announce}
			busy={busy}
			onPress={onPress}
			onDismiss={onDismiss}
		/>
	);
	const failure = shown?.tone === 'failure';

	return (
		<div ref={barRef} className={classes.root} data-testid="snackbar-root">
			{/* Read out only what's added, so the spinner in a pressed button doesn't read the whole bar again. */}
			<output aria-atomic={false}>{announce && !failure && bar}</output>
			<div role="alert" aria-atomic={false}>
				{announce && failure && bar}
			</div>
			{!announce && bar}
		</div>
	);
}
