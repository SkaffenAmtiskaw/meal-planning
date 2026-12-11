'use client';

import { useState } from 'react';

import { Collapse, Group, Paper, Text } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';

import clsx from 'clsx';

import { useDishLinkingContext } from '#calendar/_components/MealForm/_hooks/useDishLinking';
import { usePlannerSavedItems } from '#calendar/_hooks/usePlannerSavedItems';
import { useFocusOnExpand, useIsMobile } from '@/_hooks';

import classes from './Dish.module.css';

import { useDish } from '../../_hooks/useDish';
import { DishNoteSection } from './_components/DishNoteSection/DishNoteSection';
import { DishPanel } from './_components/DishPanel/DishPanel';
import { DishRecipeSection } from './_components/DishRecipeSection/DishRecipeSection';
import { DishRow } from './_components/DishRow/DishRow';
import { PhoneSavedList } from './_components/PhoneSavedList/PhoneSavedList';

type Props = {
	canDelete: boolean;
};

/**
 * One dish's box: its row, then its panel. Whether the panel is open isn't part
 * of the meal's values, so each dish keeps its own, and several can be open at
 * once. A closed dish shows its note under its row. On a phone, while the
 * dish's saved list is open, the list sits under the row and takes the chips'
 * place, so the box decides once whether it shows and tells the row.
 */
export const Dish = ({ canDelete }: Props) => {
	const { dish, nameError } = useDish();
	const { linkingKey, openDishList } = useDishLinkingContext();
	const nameless = nameError !== null;
	const linking = linkingKey === dish.key;
	const listOpenId = openDishList?.key === dish.key ? openDishList.id : null;
	const isMobile = useIsMobile();
	const savedItems = usePlannerSavedItems();
	const [panelOpen, setPanelOpen] = useState(false);
	// The name's area, where a tap leaves the phone list open.
	const [nameNode, setNameNode] = useState<HTMLDivElement | null>(null);
	/**
	 * In a planner with no saved recipes, an open list stays hidden until
	 * something is typed, and the row keeps its chips until then.
	 */
	const showList =
		isMobile &&
		listOpenId !== null &&
		(savedItems.length > 0 || dish.name.trim() !== '');
	const { ref: noteRef, requestFocus: focusNote } =
		useFocusOnExpand<HTMLTextAreaElement>(panelOpen);

	const togglePanel = () => setPanelOpen((wasOpen) => !wasOpen);
	// Opening the panel from the note chip puts the cursor in the note.
	const toggleFromNote = () => {
		if (!panelOpen) {
			focusNote();
		}
		togglePanel();
	};

	return (
		<Paper
			withBorder
			p="xs"
			className={clsx(
				classes.dish,
				linking && classes.linking,
				nameless && classes.nameless,
			)}
			data-testid="dish"
			data-dish-key={dish.key}
		>
			<DishRow
				canDelete={canDelete}
				panelOpen={panelOpen}
				listOpen={showList}
				onTogglePanel={togglePanel}
				onToggleNote={toggleFromNote}
				nameRef={setNameNode}
			/>
			{/* Keyed on the open, so each new open starts the list afresh. */}
			{showList && <PhoneSavedList key={listOpenId} fieldNode={nameNode} />}
			{!panelOpen && dish.note !== '' && (
				<Text size="sm" c="var(--text-muted)" mt="xs" className={classes.note}>
					{dish.note}
				</Text>
			)}
			{nameless && (
				<Group gap={6} mt="xs" wrap="nowrap" role="alert">
					<IconAlertCircle
						size={14}
						color="var(--mantine-color-error)"
						aria-hidden
					/>
					<Text size="sm" fw={500} c="var(--mantine-color-error)">
						{nameError}
					</Text>
				</Group>
			)}
			<Collapse expanded={panelOpen}>
				<DishPanel>
					<DishRecipeSection />
					<DishNoteSection noteRef={noteRef} />
				</DishPanel>
			</Collapse>
		</Paper>
	);
};
