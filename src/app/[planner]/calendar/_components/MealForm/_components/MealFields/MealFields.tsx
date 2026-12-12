'use client';

import { Box, Flex, Stack, Textarea, TextInput } from '@mantine/core';

import { useMealFormContext } from '#calendar/_components/_hooks/useMealForm';

import classes from './MealFields.module.css';

import { MealDateField } from './_components/MealDateField/MealDateField';

/**
 * The meal's Date, Meal name and Description, bound to the meal form. The E2E
 * helpers find each field by its label. Date and Meal name share a line when
 * there's room for both. Description fills the rest of the Meal column beside
 * the dishes. While the fields sit above the dishes it's a short box, so the
 * dishes start higher, and in a phone's card it's 3 rows.
 */
export const MealFields = ({ autoFocusDate }: { autoFocusDate?: boolean }) => {
	const form = useMealFormContext();

	return (
		<Stack gap="sm" className={classes.fill}>
			<Flex gap="sm" wrap="wrap">
				<Box className={classes.date}>
					<MealDateField
						value={form.values.date}
						onChange={(date) => form.setFieldValue('date', date)}
						autoFocus={autoFocusDate}
					/>
				</Box>
				<TextInput
					className={classes.name}
					label="Meal name"
					withAsterisk
					{...form.getInputProps('mealName')}
				/>
			</Flex>
			<Textarea
				label="Description"
				placeholder="Optional"
				rows={3}
				classNames={{
					root: classes.descriptionRoot,
					wrapper: classes.descriptionWrapper,
					input: classes.descriptionInput,
				}}
				{...form.getInputProps('description')}
			/>
		</Stack>
	);
};
