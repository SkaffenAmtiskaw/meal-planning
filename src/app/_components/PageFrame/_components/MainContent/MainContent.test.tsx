import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { MainContent } from './MainContent';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('MainContent', () => {
	it('renders (coverage only, no logic)', () => {
		render(<MainContent>content</MainContent>);
	});
});
