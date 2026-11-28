import clsx from 'clsx';

import classes from './DishSourceMark.module.css';

import type { DishSourceKind } from '../_utils/types';

/**
 * The mark that shows where a dish comes from: a filled green dot for a saved
 * recipe, a hollow green ring for a reference, a grey ring for nothing linked.
 * The text beside it says what it is, so it's hidden from screen readers.
 */
export const DishSourceMark = ({ kind }: { kind: DishSourceKind }) => (
	<span className={clsx(classes.mark, classes[kind])} aria-hidden="true" />
);
