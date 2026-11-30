import { CloseButton } from '@mantine/core';

import classes from './CloseButton.module.css';

// Adds the on-dark variant, for an × on a dark fill.
export const closeButtonDefaults = CloseButton.extend({ classNames: classes });
