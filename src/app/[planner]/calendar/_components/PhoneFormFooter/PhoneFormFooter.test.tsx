import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { PhoneFormFooter } from './PhoneFormFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('PhoneFormFooter', () => {
	it('renders (coverage only, no logic)', () => {
		render(<PhoneFormFooter>Add Meal</PhoneFormFooter>);
	});
});
