'use client';

import type { ReactElement } from 'react';

import { Button } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

import type { DateTime } from 'luxon';

import { useOpenAddMealOnDay } from '#calendar/_hooks/useCalendarModal';
import { useCanWrite } from '@/app/[planner]/_components';

interface AddMealRowProps {
	date: DateTime;
}

// The "Add meal" button on a desktop list day with no meals, which opens Add Meal with its day filled in. Hidden from read-only users.
export function AddMealRow({ date }: AddMealRowProps): ReactElement | null {
	const canWrite = useCanWrite();
	const openAddMeal = useOpenAddMealOnDay(date);

	if (!canWrite) {
		return null;
	}

	return (
		<Button
			variant="subtle"
			size="sm"
			ml={22}
			w="fit-content"
			leftSection={<IconPlus size={16} />}
			onClick={openAddMeal}
		>
			Add meal
		</Button>
	);
}
