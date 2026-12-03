'use client';

import type { ComponentProps } from 'react';

import {
	hasRequiredFields,
	useMealFormContext,
} from '#calendar/_components/_hooks/useMealForm';
import { BusyButton } from '@/_components';

type Props = Pick<ComponentProps<typeof BusyButton>, 'fullWidth'> & {
	saving: boolean;
};

/**
 * Add Meal's submit button, held back until Date and Meal name are filled in
 * the form it sits in. Each footer picks its width.
 */
export const AddMealSubmitButton = ({ saving, ...look }: Props) => {
	const form = useMealFormContext();

	return (
		<BusyButton
			{...look}
			type="submit"
			variant="cta"
			busy={saving}
			disabled={!hasRequiredFields(form.values)}
		>
			Add Meal
		</BusyButton>
	);
};
