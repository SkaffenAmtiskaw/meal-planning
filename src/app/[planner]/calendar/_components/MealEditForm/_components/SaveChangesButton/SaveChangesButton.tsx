'use client';

import type { ComponentProps } from 'react';

import { BusyButton } from '@/_components';

import type { MealEditRunning } from '../../_hooks/useMealEditActions/types';

type Props = Pick<ComponentProps<typeof BusyButton>, 'size' | 'fullWidth'> & {
	// Whether there's a change and Date and Meal name are filled, as Add Meal's button waits for.
	canSave: boolean;
	running: MealEditRunning;
};

/**
 * The edit form's submit button, held back until there's a change it can save
 * and while a delete runs. Each footer picks its size.
 */
export const SaveChangesButton = ({ canSave, running, ...look }: Props) => (
	<BusyButton
		{...look}
		type="submit"
		variant="cta"
		disabled={!canSave || running === 'delete'}
		busy={running === 'save'}
	>
		Save changes
	</BusyButton>
);
