'use client';

import type { ComponentProps } from 'react';

import { IconTrash } from '@tabler/icons-react';

import { BusyButton } from '@/_components';

import type { MealEditRunning } from '../../_hooks/useMealEditActions/types';

type Props = Pick<
	ComponentProps<typeof BusyButton>,
	'variant' | 'size' | 'fullWidth'
> & {
	running: MealEditRunning;
	onDelete: () => void;
};

/**
 * Delete meal, in red with its trash icon, held back while a save runs. Each
 * place it sits picks its look, such as red text in a footer.
 */
export const DeleteMealButton = ({ running, onDelete, ...look }: Props) => (
	<BusyButton
		{...look}
		color="red"
		leftSection={<IconTrash size={16} />}
		disabled={running === 'save'}
		busy={running === 'delete'}
		onClick={onDelete}
	>
		Delete meal
	</BusyButton>
);
