'use client';

import type { ReactElement } from 'react';

import { SimpleGrid, Text, UnstyledButton } from '@mantine/core';

import { useIsMobile } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

import classes from './DateShortcutCards.module.css';

import type { DateShortcut } from '../../types';

type Props = {
	shortcuts: DateShortcut[];
	// Called with the ISO date of the card picked.
	onPick: (date: string) => void;
};

/**
 * The date picker's shortcut cards, two to a row, each showing what it's
 * called and the date it picks. It only reports the pick.
 */
export function DateShortcutCards({ shortcuts, onPick }: Props): ReactElement {
	// Phones get touch sizes, as the grid's days do.
	const isMobile = useIsMobile();

	return (
		<SimpleGrid cols={2} spacing="xs">
			{shortcuts.map((shortcut, index) => {
				const date = formatDate(shortcut.date, 'shortWeekdayMonthDay');
				return (
					<UnstyledButton
						key={shortcut.date}
						className={classes.card}
						display="block"
						ta="left"
						bd="1px solid var(--mantine-color-default-border)"
						bdrs="md"
						// The design's phone cards are larger, to match the grid's touch-size days.
						px={isMobile ? 'md' : 'sm'}
						py={isMobile ? 'sm' : 'xs'}
						// The name joins the two lines with a comma, which their text alone wouldn't give.
						aria-label={`${shortcut.label}, ${date}`}
						// Mantine's focus trap focuses the first card when the picker opens.
						data-autofocus={index === 0 || undefined}
						onClick={() => onPick(shortcut.date)}
					>
						<Text span display="block" fz={isMobile ? 'md' : 'sm'} fw={600}>
							{shortcut.label}
						</Text>
						<Text
							span
							display="block"
							fz={isMobile ? 'sm' : 'xs'}
							c="var(--text-muted)"
						>
							{date}
						</Text>
					</UnstyledButton>
				);
			})}
		</SimpleGrid>
	);
}
