'use client';

import type { ReactElement } from 'react';

import { ActionIcon } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

import { useCanWrite } from '@/app/[planner]/_components';

import { GUTTER_BUTTON_SIZE } from './_constants';
import styles from './AddMealGutterButton.module.css';

interface AddMealGutterButtonProps {
	onClick: () => void;
}

// A desktop list day's + button in the date gutter. Hidden from read-only users.
export function AddMealGutterButton({
	onClick,
}: AddMealGutterButtonProps): ReactElement | null {
	const canWrite = useCanWrite();

	if (!canWrite) {
		return null;
	}

	return (
		<ActionIcon
			className={styles.button}
			variant="subtle"
			size={GUTTER_BUTTON_SIZE}
			radius="xl"
			onClick={onClick}
		>
			<IconPlus size={14} />
		</ActionIcon>
	);
}
