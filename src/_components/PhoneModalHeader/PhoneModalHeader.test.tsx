import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PhoneModalHeader } from './PhoneModalHeader';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('PhoneModalHeader', () => {
	it('runs its own cancel when Cancel is clicked', () => {
		const onCancel = vi.fn();
		render(<PhoneModalHeader title="Add Meal" onCancel={onCancel} />);

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(onCancel).toHaveBeenCalledTimes(1);
	});
});
