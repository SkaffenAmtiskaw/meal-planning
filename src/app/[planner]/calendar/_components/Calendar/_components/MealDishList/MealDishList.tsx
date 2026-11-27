import type { ReactElement } from 'react';

import { Group, List, ListItem, Text } from '@mantine/core';
import { IconExternalLink } from '@tabler/icons-react';

import styles from './MealDishList.module.css';

import type { ResolvedDish } from '../../../../_utils/types';
import { dishSource } from '../../../_utils/dishSource';
import { isCookbookReference } from '../../../_utils/isCookbookReference';
import { opensInNewTab } from '../../../_utils/opensInNewTab';
import { DishLink } from '../../../DishLink/DishLink';
import { DishNote } from '../../../DishNote/DishNote';

interface MealDishListProps {
	dishes: ResolvedDish[];
	plannerId: string;
}

export function MealDishList({
	dishes,
	plannerId,
}: MealDishListProps): ReactElement {
	return (
		<List listStyleType="none" spacing={5} className={styles.dishList}>
			{dishes.map((dish) => {
				const source = dishSource(dish, plannerId);

				return (
					<ListItem key={dish._id}>
						<Group align="baseline" gap="xs" wrap="wrap">
							<span className={styles.dishName}>
								<DishLink dish={dish} plannerId={plannerId} size="sm" />
							</span>
							{opensInNewTab(source) && (
								<IconExternalLink
									aria-hidden
									size={9}
									color="var(--mantine-primary-color-filled)"
								/>
							)}
							{isCookbookReference(source) && (
								<Text size="xs" c="var(--text-muted)" fs="italic" span>
									{source.text}
								</Text>
							)}
						</Group>
						<DishNote note={dish.note} maw="60ch" mt={1} />
					</ListItem>
				);
			})}
		</List>
	);
}
