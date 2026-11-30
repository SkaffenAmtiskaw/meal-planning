import { Button } from '@mantine/core';

import classes from './Button.module.css';

// Gives the on-dark variant a focus ring that shows on its dark fill.
export const buttonDefaults = Button.extend({ classNames: classes });
