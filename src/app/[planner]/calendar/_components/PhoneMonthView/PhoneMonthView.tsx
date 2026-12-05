'use client';

import { useMemo } from 'react';
import type { ReactElement } from 'react';

import { Stack } from '@mantine/core';

import { useToday } from '@/_hooks';
import { TAG_COLORS } from '@/_theme/colors';

import { MobileAddMealButton } from '../AddMealButton';
import { useCalendarMeals } from '../../_hooks/useCalendarMeals';
import { MobileMonthGrid } from '../Calendar/MobileMonthGrid/MobileMonthGrid';
import type { MobileMonthGridMeal } from '../Calendar/MobileMonthGrid/types';
import { MobileAgenda } from './_components/MobileAgenda/MobileAgenda';
import { MobileAgendaSkeleton } from './_components/MobileAgenda/MobileAgendaSkeleton';

interface PhoneMonthViewProps {
	plannerId: string;
}

export function PhoneMonthView({
	plannerId,
}: PhoneMonthViewProps): ReactElement {
	const meals = useCalendarMeals();
	const { isKnown } = useToday();

	const dots = useMemo<MobileMonthGridMeal[]>(
		() =>
			meals.map((meal) => ({
				id: meal.id,
				date: meal.date,
				color: TAG_COLORS[meal.color].border,
			})),
		[meals],
	);

	return (
		<Stack flex={1} mih={0} gap="md">
			<MobileMonthGrid meals={dots} />
			{/* The agenda lists the selected day, which starts on today, so it waits for today. */}
			{isKnown('day') ? (
				<MobileAgenda plannerId={plannerId} />
			) : (
				<MobileAgendaSkeleton />
			)}
			<MobileAddMealButton />
		</Stack>
	);
}
