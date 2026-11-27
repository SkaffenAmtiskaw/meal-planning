import type { ReactElement } from 'react';

import { Anchor, Text, VisuallyHidden } from '@mantine/core';

import { LinkAnchor } from '@/_components';

import type { ResolvedDish } from '../../_utils/types';
import { dishSource } from '../_utils/dishSource';
import { opensInNewTab } from '../_utils/opensInNewTab';

interface DishLinkProps {
	dish: ResolvedDish;
	plannerId: string;
	tabIndex?: number;
	size?: 'xs' | 'sm' | 'md';
	fw?: number;
}

export function DishLink({
	dish,
	plannerId,
	tabIndex,
	size = 'xs',
	fw,
}: DishLinkProps): ReactElement {
	const source = dishSource(dish, plannerId);

	if (source.kind === 'none' || !source.link) {
		return (
			<Text size={size} fw={fw}>
				{dish.name}
			</Text>
		);
	}

	if (opensInNewTab(source)) {
		return (
			<Anchor
				href={source.link.href}
				target="_blank"
				rel="noreferrer"
				size={size}
				fw={fw}
				tabIndex={tabIndex}
			>
				{dish.name}
				<VisuallyHidden> (opens in a new tab)</VisuallyHidden>
			</Anchor>
		);
	}

	return (
		<LinkAnchor href={source.link.href} size={size} fw={fw} tabIndex={tabIndex}>
			{dish.name}
		</LinkAnchor>
	);
}
