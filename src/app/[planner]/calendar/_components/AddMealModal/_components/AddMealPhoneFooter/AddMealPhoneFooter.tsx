'use client';

import { PhoneFormFooter } from '#calendar/_components/PhoneFormFooter/PhoneFormFooter';

import { AddMealSubmitButton } from '../AddMealSubmitButton/AddMealSubmitButton';

/**
 * Add Meal's footer on a phone: one full-width Add Meal. The phone's frame has
 * Cancel in its top bar, so the footer holds only the submit.
 */
export const AddMealPhoneFooter = ({ saving }: { saving: boolean }) => (
	<PhoneFormFooter>
		<AddMealSubmitButton saving={saving} fullWidth />
	</PhoneFormFooter>
);
