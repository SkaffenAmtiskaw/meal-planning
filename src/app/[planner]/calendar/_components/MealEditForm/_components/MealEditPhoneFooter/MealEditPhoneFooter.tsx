'use client';

import { PhoneFormFooter } from '#calendar/_components/PhoneFormFooter/PhoneFormFooter';
import { UnsavedChangesMarker } from '@/_components';

import type { MealEditRunning } from '../../_hooks/useMealEditActions/types';
import { SaveChangesButton } from '../SaveChangesButton/SaveChangesButton';

type Props = {
	// Whether the form differs from the meal as stored.
	changed: boolean;
	canSave: boolean;
	running: MealEditRunning;
};

/**
 * The phone edit sheet's footer: the marker centered above a full-width Save
 * changes. The sheet has Cancel in its top bar and Delete meal at the end of
 * its scroll, so the footer holds only the save.
 */
export const MealEditPhoneFooter = ({ changed, canSave, running }: Props) => (
	<PhoneFormFooter>
		{changed && <UnsavedChangesMarker />}
		<SaveChangesButton
			canSave={canSave}
			running={running}
			size="lg"
			fullWidth
		/>
	</PhoneFormFooter>
);
