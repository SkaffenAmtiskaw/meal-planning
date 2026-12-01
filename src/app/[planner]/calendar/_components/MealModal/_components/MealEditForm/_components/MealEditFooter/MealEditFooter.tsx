'use client';

import { Button } from '@mantine/core';

import { ActionBar, BusyButton, UnsavedChangesMarker } from '@/_components';

type Props = {
	// Whether the form differs from the meal as stored.
	changed: boolean;
	// Whether there's a change and Date and Meal name are filled, as Add Meal's button waits for.
	canSave: boolean;
	saving: boolean;
	onCancel: () => void;
};

/**
 * Edit mode's Cancel and Save changes, on the right. The marker shows as soon
 * as anything changes, even while Save changes is held back. The left side is
 * kept free for deleting the meal.
 */
export const MealEditFooter = ({
	changed,
	canSave,
	saving,
	onCancel,
}: Props) => (
	<ActionBar
		right={
			<>
				{changed && <UnsavedChangesMarker />}
				<Button variant="subtle" onClick={onCancel}>
					Cancel
				</Button>
				<BusyButton
					type="submit"
					variant="cta"
					disabled={!canSave}
					busy={saving}
				>
					Save changes
				</BusyButton>
			</>
		}
	/>
);
