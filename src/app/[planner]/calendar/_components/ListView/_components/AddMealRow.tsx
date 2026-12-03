'use client';

import type { ReactElement } from 'react';

import { Button } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

import { useCanWrite } from '@/app/[planner]/_components';

interface AddMealRowProps {
	onClick: () => void;
}

// The "Add meal" button on a desktop list day with no meals. Hidden from read-only users.
export function AddMealRow({ onClick }: AddMealRowProps): ReactElement | null {
	const canWrite = useCanWrite();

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
			onClick={onClick}
		>
			Add meal
		</Button>
	);
}
