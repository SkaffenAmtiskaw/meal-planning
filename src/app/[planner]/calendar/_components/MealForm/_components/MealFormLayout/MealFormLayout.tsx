'use client';

import type { ReactNode } from 'react';

import { Box } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import classes from './MealFormLayout.module.css';

import { MealFormLayoutDesktop } from './_components/MealFormLayoutDesktop/MealFormLayoutDesktop';
import { MealFormLayoutMobile } from './_components/MealFormLayoutMobile/MealFormLayoutMobile';

type Props = {
	alert: ReactNode;
	meal: ReactNode;
	dishes: ReactNode;
	// The desktop Saved recipes column's content. A phone has no column, so it isn't shown there.
	saved: ReactNode;
	// What sits at the end of a phone's scroll. Desktop has a footer for it instead, so it isn't shown there.
	end?: ReactNode;
	footer: ReactNode;
};

/**
 * Lays out the form's parts above a footer that stays put. The footer draws
 * its own border and padding. A phone has no room
 * for a Saved recipes column, so it gets a layout of its own.
 */
export const MealFormLayout = ({
	alert,
	meal,
	dishes,
	saved,
	end,
	footer,
}: Props) => {
	const isMobile = useIsMobile();

	return (
		<Box className={classes.root}>
			{isMobile ? (
				<MealFormLayoutMobile
					alert={alert}
					meal={meal}
					dishes={dishes}
					end={end}
				/>
			) : (
				<MealFormLayoutDesktop
					alert={alert}
					meal={meal}
					dishes={dishes}
					saved={saved}
				/>
			)}
			<Box className={classes.footer} data-testid="footer">
				{footer}
			</Box>
		</Box>
	);
};
