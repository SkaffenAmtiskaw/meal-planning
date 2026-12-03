import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ComponentProps, ReactNode } from 'react';

import { BusyButton, UnsavedChangesMarker } from '@/_components';

import { MealEditFooter } from './MealEditFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_components', () => ({
	ActionBar: vi.fn(({ left, right }: { left: ReactNode; right: ReactNode }) => (
		<>
			{left}
			{right}
		</>
	)),
	BusyButton: vi.fn(() => null),
	UnsavedChangesMarker: vi.fn(() => null),
}));

const props: ComponentProps<typeof MealEditFooter> = {
	changed: true,
	canSave: true,
	running: null,
	onCancel: vi.fn(),
	onDelete: vi.fn(),
};

const buttonProps = (label: string) =>
	vi
		.mocked(BusyButton)
		.mock.calls.map(([buttonProps]) => buttonProps)
		.findLast((buttonProps) => buttonProps.children === label);
const saveProps = () => buttonProps('Save changes');
const deleteProps = () => buttonProps('Delete meal');

describe('MealEditFooter', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('cancels from Cancel', () => {
		render(<MealEditFooter {...props} />);

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(props.onCancel).toHaveBeenCalledTimes(1);
	});

	it('shows no marker until something changes', () => {
		render(<MealEditFooter {...props} changed={false} canSave={false} />);

		expect(UnsavedChangesMarker).not.toHaveBeenCalled();
	});

	it('shows the marker but holds Save changes back while a change leaves a required field empty', () => {
		render(<MealEditFooter {...props} canSave={false} />);

		expect(UnsavedChangesMarker).toHaveBeenCalled();
		expect(saveProps()?.disabled).toBe(true);
	});

	it('lets Save changes save once it can', () => {
		render(<MealEditFooter {...props} />);

		expect(saveProps()?.disabled).toBe(false);
	});

	it('shows Save changes busy while it saves', () => {
		render(<MealEditFooter {...props} running="save" />);

		expect(saveProps()?.busy).toBe(true);
	});

	it('deletes from Delete meal, drawn as red text', () => {
		render(<MealEditFooter {...props} />);

		expect(deleteProps()).toMatchObject({
			variant: 'subtle',
			color: 'red',
			onClick: props.onDelete,
			busy: false,
			disabled: false,
		});
	});

	it('shows Delete meal busy and holds Save changes back while it deletes', () => {
		render(<MealEditFooter {...props} running="delete" />);

		expect(deleteProps()?.busy).toBe(true);
		expect(saveProps()?.disabled).toBe(true);
	});

	it('holds Delete meal back while a save runs', () => {
		render(<MealEditFooter {...props} running="save" />);

		expect(deleteProps()?.disabled).toBe(true);
	});
});
