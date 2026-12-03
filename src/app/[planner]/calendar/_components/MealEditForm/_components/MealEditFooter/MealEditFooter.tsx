'use client';

import { Button } from '@mantine/core';

import { ActionBar, UnsavedChangesMarker } from '@/_components';

import type { MealEditRunning } from '../../_hooks/useMealEditActions/types';
import { DeleteMealButton } from '../DeleteMealButton/DeleteMealButton';
import { SaveChangesButton } from '../SaveChangesButton/SaveChangesButton';

type Props = {
	// Whether the form differs from the meal as stored.
	changed: boolean;
	canSave: boolean;
	running: MealEditRunning;
	onCancel: () => void;
	onDelete: () => void;
};

/**
 * The desktop edit form's footer: Delete meal on the left, Cancel and Save
 * changes on the right. The marker shows as soon as anything changes, even
 * while Save changes is held back.
 */
export const MealEditFooter = ({
	changed,
	canSave,
	running,
	onCancel,
	onDelete,
}: Props) => (
	<ActionBar
		left={
			<DeleteMealButton
				variant="subtle"
				running={running}
				onDelete={onDelete}
			/>
		}
		right={
			<>
				{changed && <UnsavedChangesMarker />}
				<Button variant="subtle" onClick={onCancel}>
					Cancel
				</Button>
				<SaveChangesButton canSave={canSave} running={running} />
			</>
		}
	/>
);
