import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { UnsavedChangesMarker } from './UnsavedChangesMarker';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('UnsavedChangesMarker', () => {
	it('renders (coverage only, no logic)', () => {
		render(<UnsavedChangesMarker />);
	});
});
