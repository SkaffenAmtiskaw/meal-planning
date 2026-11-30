'use client';

import type { ComponentProps, ReactElement } from 'react';

import { Button, type ButtonProps, Loader } from '@mantine/core';

type Props = Omit<ButtonProps, 'loading'> &
	ComponentProps<'button'> & {
		// While true it shows a spinner and ignores clicks, but stays focusable.
		busy: boolean;
	};

/**
 * A button that shows it's working without being disabled. Mantine's
 * `loading` disables the button, and a browser moves focus off a disabled
 * button, so a keyboard user would lose their place.
 */
export function BusyButton({
	busy,
	onClick,
	leftSection,
	...props
}: Props): ReactElement {
	return (
		<Button
			{...props}
			aria-disabled={busy || undefined}
			leftSection={
				busy ? <Loader size="xs" color="currentColor" /> : leftSection
			}
			// Also keeps a busy submit button from submitting its form again.
			onClick={busy ? (event) => event.preventDefault() : onClick}
		/>
	);
}
