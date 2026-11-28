import { screen } from '@testing-library/react';
import { expect } from 'vitest';

/**
 * Checks that the elements with these test ids come in this order in the page.
 * The DOM order is the Tab order, so a test of a layout's Tab order checks this.
 */
export const expectInDomOrder = (testIds: string[]) => {
	const nodes = testIds.map((id) => screen.getByTestId(id));
	for (let i = 1; i < nodes.length; i++) {
		expect(
			nodes[i - 1].compareDocumentPosition(nodes[i]) &
				Node.DOCUMENT_POSITION_FOLLOWING,
			`${testIds[i - 1]} comes before ${testIds[i]}`,
		).toBeTruthy();
	}
};
