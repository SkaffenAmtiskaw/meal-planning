import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BusyButton } from '@/_components';

import { DeleteMealButton } from './DeleteMealButton';

vi.mock('@/_components', () => ({ BusyButton: vi.fn(() => null) }));

const onDelete = vi.fn();
const buttonProps = () => vi.mocked(BusyButton).mock.lastCall?.[0];

describe('DeleteMealButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('deletes, in red, in the look its place gives it', () => {
		render(
			<DeleteMealButton
				running={null}
				onDelete={onDelete}
				variant="subtle"
				fullWidth
			/>,
		);

		expect(buttonProps()).toMatchObject({
			variant: 'subtle',
			fullWidth: true,
			color: 'red',
			onClick: onDelete,
			busy: false,
			disabled: false,
		});
	});

	it('shows busy while it deletes', () => {
		render(<DeleteMealButton running="delete" onDelete={onDelete} />);

		expect(buttonProps()?.busy).toBe(true);
	});

	it('is held back while a save runs', () => {
		render(<DeleteMealButton running="save" onDelete={onDelete} />);

		expect(buttonProps()?.disabled).toBe(true);
	});
});
