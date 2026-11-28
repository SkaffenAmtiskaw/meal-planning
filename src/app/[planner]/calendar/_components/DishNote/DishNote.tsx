import { Text, type TextProps } from '@mantine/core';

import classes from './DishNote.module.css';

type Props = {
	note?: string;
	size?: 'xs' | 'sm';
} & Pick<TextProps, 'maw' | 'mt'>;

/**
 * A dish's note on its own line, in full: never cut short, and with the line
 * breaks it was written with. Draws nothing when the dish has no note.
 */
export const DishNote = ({ note, size = 'xs', ...layout }: Props) =>
	note ? (
		<Text size={size} c="navy" lh={1.5} className={classes.note} {...layout}>
			{note}
		</Text>
	) : null;
