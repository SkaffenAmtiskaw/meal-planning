import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { expectInDomOrder } from '#test';

import { MealFormLayoutMobile } from './MealFormLayoutMobile';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('MealFormLayoutMobile', () => {
	it('orders the error, the meal fields, the dishes, then the end of the scroll', () => {
		render(
			<MealFormLayoutMobile
				alert={<div data-testid="alert" />}
				meal={<div data-testid="meal" />}
				dishes={<div data-testid="dishes" />}
				end={<div data-testid="end" />}
			/>,
		);

		expectInDomOrder(['alert', 'meal', 'dishes', 'end']);
	});
});
