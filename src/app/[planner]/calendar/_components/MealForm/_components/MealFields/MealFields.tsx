'use client';

import { Box, Flex, Stack, Textarea, TextInput } from '@mantine/core';

import { useMealFormContext } from '#calendar/_components/_hooks/useMealForm';

import classes from './MealFields.module.css';

import { MealDateField } from './_components/MealDateField/MealDateField';

/**
 * The meal's Date, Meal name and Description, bound to the meal form. The E2E
 * helpers find each field by its label. Date and Meal name share a line when
 * there's room for both. Description fills whatever height its parent gives
 * it: the rest of the Meal column in three columns, a short box in two panes,
 * and 3 rows in a phone's card.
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
