import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MealFormLayoutMobile } from './MealFormLayoutMobile';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

// The DOM order is the Tab order, so each part must come after the one before it.
const expectInOrder = (testIds: string[]) => {
	const nodes = testIds.map((id) => screen.getByTestId(id));
	for (let i = 1; i < nodes.length; i++) {
		expect(
			nodes[i - 1].compareDocumentPosition(nodes[i]) &
				Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	}
};

describe('MealFormLayoutMobile', () => {
	it('orders the error, the meal fields, then the dishes, with no Saved recipes column', () => {
		render(
			<MealFormLayoutMobile
				alert={<div data-testid="alert" />}
				meal={<div data-testid="meal" />}
				dishes={<div data-testid="dishes" />}
			/>,
		);

		expectInOrder(['alert', 'meal', 'dishes']);
		expect(screen.queryByTestId('saved-column')).toBeNull();
	});
});
