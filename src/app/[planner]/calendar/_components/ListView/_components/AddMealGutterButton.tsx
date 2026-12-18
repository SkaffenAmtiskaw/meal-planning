'use client';

import type { ReactElement } from 'react';

import { ActionIcon } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

import type { DateTime } from 'luxon';

import { useOpenAddMealOnDay } from '#calendar/_hooks/useCalendarModal';
import { useCanWrite } from '@/app/[planner]/_components';

import { GUTTER_BUTTON_SIZE } from './_constants';

interface AddMealGutterButtonProps {
	date: DateTime;
	/** Sets when the button shows, which its day's row decides. */
	className: string;
}

// A desktop list day's + button in the date gutter, which opens Add Meal with its day filled in. Hidden from read-only users.
export function AddMealGutterButton({
	date,
	className,
}: AddMealGutterButtonProps): ReactElement | null {
	const canWrite = useCanWrite();
	const openAddMeal = useOpenAddMealOnDay(date);

	if (!canWrite) {
		return null;
	}

	return (
		<ActionIcon
			className={className}
			variant="subtle"
			size={GUTTER_BUTTON_SIZE}
			radius="xl"
			onClick={openAddMeal}
		>
			<IconPlus size={14} />
		</ActionIcon>
	);
}
