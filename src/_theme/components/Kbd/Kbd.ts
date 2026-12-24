import { Kbd } from '@mantine/core';

import classes from './Kbd.module.css';

// Puts key labels in the app's own font rather than Mantine's monospace one, and adds the on-dark variant, for a label on a dark fill.
export const kbdDefaults = Kbd.extend({
	defaultProps: { ff: 'text' },
	classNames: classes,
});
