'use client';

import { Button, Stack } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

import { useMealDishes } from '#calendar/_components/_hooks/useMealForm';
import { DishesHeading } from '#calendar/_components/DishesHeading/DishesHeading';
import { useIsMobile } from '@/_hooks';

import { DishProvider } from '../../_hooks/useDish';
import { DishRow } from '../DishRow/DishRow';

type Props = {
	onAddDish: () => void;
};

// DISHES with its count, a row for each dish, then Add dish.
export const DishList = ({ onAddDish }: Props) => {
	const { dishes, dishCount } = useMealDishes();
	const isMobile = useIsMobile();

	return (
		<Stack gap="xs">
			{/* A phone puts the count at the far end of the line, as its narrow column has room for nothing else there. */}
			<DishesHeading
				count={dishCount}
				justify={isMobile ? 'space-between' : 'flex-start'}
			/>
			{dishes.map((dish, index) => (
				<DishProvider key={dish.key} dish={dish} index={index}>
					<DishRow canDelete={dishes.length > 1} />
				</DishProvider>
			))}
			<Button
				variant="dashed"
				size="md"
				fullWidth
				leftSection={<IconPlus size={16} />}
				onClick={onAddDish}
			>
				Add dish
			</Button>
		</Stack>
	);
};
