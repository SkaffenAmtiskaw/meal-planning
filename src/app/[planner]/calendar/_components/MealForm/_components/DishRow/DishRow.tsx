'use client';

import type { Ref } from 'react';

import { ActionIcon, Group } from '@mantine/core';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';

import clsx from 'clsx';

import { useIsMobile } from '@/_hooks';

import classes from './DishRow.module.css';

import { useDish } from '../../_hooks/useDish';
import { DeleteDishButton } from '../DeleteDishButton/DeleteDishButton';
import { DishNameInput } from '../DishNameInput/DishNameInput';
import { DishNameSearch } from '../DishNameSearch/DishNameSearch';
import { NoteChip } from '../NoteChip/NoteChip';
import { RecipeChip } from '../RecipeChip/RecipeChip';

type Props = {
	canDelete: boolean;
	// Whether the dish's panel is open, for the arrow.
	panelOpen: boolean;
	// Whether the phone saved list is open, which takes the chips' place.
	listOpen: boolean;
	onTogglePanel: () => void;
	onToggleNote: () => void;
	// The name's area, where a tap leaves the phone list open.
	nameRef: Ref<HTMLDivElement>;
};

/**
 * A dish's line. The panel and the phone list belong to the whole dish, so the
 * line only reports taps on its chips and arrow, and draws what it's told. On a
 * phone, the name field searches saved recipes, as the design shows.
 */
export const DishRow = ({
	canDelete,
	panelOpen,
	listOpen,
	onTogglePanel,
	onToggleNote,
	nameRef,
}: Props) => {
	const { dish } = useDish();
	const isMobile = useIsMobile();

	return (
		<div
			className={clsx(
				classes.line,
				listOpen && classes.listOpen,
				!canDelete && classes.noDelete,
			)}
			data-testid="dish-row"
		>
			<div className={classes.name} ref={nameRef}>
				{isMobile ? <DishNameSearch /> : <DishNameInput />}
			</div>
			{!listOpen && (
				<>
					<Group gap="xs" wrap="nowrap" miw={0} className={classes.chips}>
						<RecipeChip onTogglePanel={onTogglePanel} />
						<NoteChip hasNote={dish.note !== ''} onTogglePanel={onToggleNote} />
					</Group>
					<ActionIcon
						variant="subtle"
						size="input-sm"
						className={classes.arrow}
						aria-label={panelOpen ? 'Collapse dish' : 'Expand dish'}
						aria-expanded={panelOpen}
						// Where the cursor lands on a phone when a dish next to this one is deleted.
						data-dish-focus={isMobile || undefined}
						onClick={onTogglePanel}
					>
						{panelOpen ? (
							<IconChevronUp size={18} />
						) : (
							<IconChevronDown size={18} />
						)}
					</ActionIcon>
				</>
			)}
			{canDelete && (
				<div className={classes.delete}>
					<DeleteDishButton />
				</div>
			)}
		</div>
	);
};
