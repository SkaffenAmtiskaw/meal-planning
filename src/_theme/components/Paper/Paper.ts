import { Paper } from '@mantine/core';

import classes from './Paper.module.css';

// Gives a focusable card or cell its focus ring inside its edge.
export const paperDefaults = Paper.extend({ classNames: classes });
