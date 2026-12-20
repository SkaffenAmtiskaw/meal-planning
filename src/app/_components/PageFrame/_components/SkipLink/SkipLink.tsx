import { Button } from '@mantine/core';

import classes from './SkipLink.module.css';

import { MAIN_CONTENT_ID } from '../MainContent';

/**
 * Lets a keyboard user jump over the header. It's a plain link because Next's
 * link component only scrolls to a place on the same page, and leaves focus
 * behind.
 */
export const SkipLink = () => (
	<Button
		component="a"
		href={`#${MAIN_CONTENT_ID}`}
		variant="white"
		size="xs"
		fz="sm"
		className={classes.root}
	>
		Skip to main content
	</Button>
);
