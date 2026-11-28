import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MealFormLayoutDesktop } from './MealFormLayoutDesktop';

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

describe('MealFormLayoutDesktop', () => {
	it('orders the error, the meal fields, the dishes, then Saved recipes', () => {
		render(
			<MealFormLayoutDesktop
				alert={<div data-testid="alert" />}
				meal={<div data-testid="meal" />}
				dishes={<div data-testid="dishes" />}
				saved={<div data-testid="saved" />}
			/>,
		);

		expectInOrder(['alert', 'meal', 'dishes', 'saved']);
	});
});
