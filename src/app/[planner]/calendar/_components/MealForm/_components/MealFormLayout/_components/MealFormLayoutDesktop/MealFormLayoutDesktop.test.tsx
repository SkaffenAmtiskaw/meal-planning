import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { expectInDomOrder } from '#test';

import { MealFormLayoutDesktop } from './MealFormLayoutDesktop';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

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

		expectInDomOrder(['alert', 'meal', 'dishes', 'saved']);
	});
});
