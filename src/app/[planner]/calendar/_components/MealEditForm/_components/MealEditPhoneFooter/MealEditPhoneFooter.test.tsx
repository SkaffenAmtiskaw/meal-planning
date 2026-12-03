import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { UnsavedChangesMarker } from '@/_components';

import { MealEditPhoneFooter } from './MealEditPhoneFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_components', () => ({
	UnsavedChangesMarker: vi.fn(() => null),
}));
vi.mock('../SaveChangesButton/SaveChangesButton', () => ({
	SaveChangesButton: vi.fn(() => null),
}));

describe('MealEditPhoneFooter', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it.each([
		true,
		false,
	])('shows the marker only once something changes (changed: %s)', (changed) => {
		render(
			<MealEditPhoneFooter
				changed={changed}
				canSave={changed}
				running={null}
			/>,
		);

		expect(vi.mocked(UnsavedChangesMarker).mock.calls.length > 0).toBe(changed);
	});
});
