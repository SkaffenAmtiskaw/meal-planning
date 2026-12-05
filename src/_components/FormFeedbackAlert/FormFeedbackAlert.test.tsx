import { render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { FormFeedbackAlert } from './FormFeedbackAlert';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('FormFeedbackAlert', () => {
	test.each([
		undefined,
		'',
	])('renders nothing without an error message (%j)', (errorMessage) => {
		const { container } = render(
			<FormFeedbackAlert errorMessage={errorMessage} />,
		);
		expect(container.firstChild).toBeNull();
	});

	test('renders the error message when there is one', () => {
		render(<FormFeedbackAlert errorMessage="Failed to save recipe" />);
		expect(screen.getByText('Failed to save recipe')).toBeDefined();
	});
});
