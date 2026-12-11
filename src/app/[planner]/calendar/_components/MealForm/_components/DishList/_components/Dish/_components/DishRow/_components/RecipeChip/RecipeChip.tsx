'use client';

import { DishSourceMark } from '#calendar/_components/DishSourceMark/DishSourceMark';
import { savedItemName } from '#calendar/_components/MealForm/_components/DishList/_components/Dish/_utils/savedItemName';
import { useDish } from '#calendar/_components/MealForm/_components/DishList/_hooks/useDish';
import { useDishLinkingContext } from '#calendar/_components/MealForm/_hooks/useDishLinking';
import { usePlannerSavedItems } from '#calendar/_hooks/usePlannerSavedItems';
import { PillButton } from '@/_components';
import { withoutProtocol } from '@/_utils/withoutProtocol';

import classes from './RecipeChip.module.css';

type Props = {
	onTogglePanel: () => void;
};

/**
 * Where a dish's recipe comes from: "Link recipe" while nothing is linked, the
 * saved recipe's name, or the reference without its protocol. A long label is
 * cut off, and shows in full on hover. Tapping "Link recipe" starts linking, and
 * tapping a filled chip opens or closes the dish's panel.
 */
export const RecipeChip = ({ onTogglePanel }: Props) => {
	const { dish } = useDish();
	const { startLinking } = useDishLinkingContext();
	const { source } = dish;
	const savedItems = usePlannerSavedItems();

	if (!source) {
		const label = 'Link recipe';
		return (
			<PillButton
				variant="dashed"
				className={classes.root}
				title={label}
				onClick={() => startLinking(dish.key)}
			>
				<DishSourceMark kind="none" />
				<span className={classes.label}>{label}</span>
			</PillButton>
		);
	}

	const fullLabel =
		source.kind === 'saved'
			? savedItemName(savedItems, source.savedId)
			: source.text;

	return (
		<PillButton
			className={classes.root}
			title={fullLabel}
			onClick={onTogglePanel}
		>
			<DishSourceMark kind={source.kind} />
			<span className={classes.label}>
				{source.kind === 'saved' ? fullLabel : withoutProtocol(fullLabel)}
			</span>
		</PillButton>
	);
};
