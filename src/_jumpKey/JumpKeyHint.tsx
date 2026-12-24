import type { ReactElement } from 'react';

import { Kbd, VisuallyHidden } from '@mantine/core';

import { JUMP_KEY } from './_constants';
import classes from './JumpKeyHint.module.css';

/**
 * Tells a keyboard user that F6 reaches the controls it's drawn beside. Put it
 * just before the first control in a box that joins the jump key and sits on a
 * dark fill. It shows only while the browser says the keyboard is in use.
 */
export function JumpKeyHint(): ReactElement {
	return (
		<span className={classes.hint}>
			{/* Text rather than an aria-label, because a screen reader reading out new content can skip a label. */}
			<VisuallyHidden>press</VisuallyHidden>
			{/* The margin keeps the next control's focus ring, which is drawn outside its edge, clear of the key label. */}
			<Kbd variant="on-dark" me="xs">
				{JUMP_KEY}
			</Kbd>
		</span>
	);
}
