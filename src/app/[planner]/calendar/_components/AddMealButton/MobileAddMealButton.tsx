'use client';

import type { ReactElement } from 'react';

import { Affix, Button } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

import { useToday } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';
import { useCanWrite } from '@/app/[planner]/_components';

import { useCalendarContext } from '../Calendar';
import { useOpenAddMealOnDay } from '../../_hooks/useCalendarModal';

// The phone calendar's floating Add Meal button, which opens Add Meal with the selected day filled in.
export function MobileAddMealButton(): ReactElement | null {
	const canWrite = useCanWrite();
	const { selectedDate } = useCalendarContext();
	const openAddMeal = useOpenAddMealOnDay(selectedDate);
	const { isKnown } = useToday();
	// The selected day starts on today, so until today is known the button can't say which day it adds to.
	const dayIsKnown = isKnown('day');

	if (!canWrite) {
		return null;
	}

	/**
	 * Drawn in place rather than at the end of the page, so Tab reaches it where
	 * it's written. It stays on the page while a modal is open, so focus can come
	 * back to it, and so its z-index is the page's own, which is below any modal's.
	 */
	return (
		<Affix
			withinPortal={false}
			zIndex="var(--mantine-z-index-app)"
			position={{
				bottom: 'var(--floating-button-offset)',
				right: 'var(--floating-button-offset)',
			}}
		>
			<Button
				variant="cta"
				size="lg"
				// The room kept clear for the button is worked out from its height, and Mantine's sizes don't share theirs as a variable the page can read.
				style={{ '--button-height': 'var(--add-meal-button-height)' }}
				radius="xl"
				leftSection={<IconPlus />}
				data-testid="mobile-add-meal-button"
				disabled={!dayIsKnown}
				aria-label={
					dayIsKnown
						? `Add meal for ${formatDate(selectedDate, 'weekdayMonthDay')}`
						: undefined
				}
				onClick={openAddMeal}
			>
				Add Meal
			</Button>
		</Affix>
	);
}
