'use client';

import { Button } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';

import { ActionBar, BusyButton, UnsavedChangesMarker } from '@/_components';

type Props = {
	// Whether the form differs from the meal as stored.
	changed: boolean;
	// Whether there's a change and Date and Meal name are filled, as Add Meal's button waits for.
	canSave: boolean;
	// The action running now, if any. Only one runs at a time, so the other's button is held back.
	running: 'save' | 'delete' | null;
	onCancel: () => void;
	onDelete: () => void;
};

/**
 * Edit mode's footer: Delete meal on the left, Cancel and Save changes on the
 * right. The marker shows as soon as anything changes, even while Save changes
 * is held back.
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
			<BusyButton
				variant="subtle"
				color="red"
				leftSection={<IconTrash size={16} />}
				disabled={running === 'save'}
				busy={running === 'delete'}
				onClick={onDelete}
			>
				Delete meal
			</BusyButton>
		}
		right={
			<>
				{changed && <UnsavedChangesMarker />}
				<Button variant="subtle" onClick={onCancel}>
					Cancel
				</Button>
				<BusyButton
					type="submit"
					variant="cta"
					disabled={!canSave || running === 'delete'}
					busy={running === 'save'}
				>
					Save changes
				</BusyButton>
			</>
		}
	/>
);
