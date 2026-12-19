import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { SkipLink } from './SkipLink';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('../MainContent', () => ({ MAIN_CONTENT_ID: 'main' }));

describe('SkipLink', () => {
	it('renders (coverage only, no logic)', () => {
		render(<SkipLink />);
	});
});
