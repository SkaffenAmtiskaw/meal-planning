'use client';

import { Button } from '@mantine/core';

import { ActionBar, BusyButton, UnsavedChangesMarker } from '@/_components';

type Props = {
	// Whether the form differs from the meal as stored.
	changed: boolean;
	saving: boolean;
	onCancel: () => void;
};

/**
 * Edit mode's Cancel and Save changes, on the right. Save changes waits for a
 * change. The left side is kept free for deleting the meal.
 */
export const MealEditFooter = ({ changed, saving, onCancel }: Props) => (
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
					disabled={!changed}
					busy={saving}
				>
					Save changes
				</BusyButton>
			</>
		}
	/>
);
