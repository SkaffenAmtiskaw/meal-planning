import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { act } from 'react';

import { Menu } from '@mantine/core';

import { useLayer } from '@/_hooks';

import { DropdownMenu } from './DropdownMenu';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const menuProps = () => {
	const props = vi.mocked(Menu).mock.lastCall?.[0];
	if (!props) throw new Error('Menu was not rendered.');
	return props;
};
const layerOptions = () => {
	const options = vi.mocked(useLayer).mock.lastCall?.[0];
	if (!options) throw new Error('The menu did not join the list.');
	return options;
};

describe('DropdownMenu', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('joins the list only while open, and closes when the list closes it', () => {
		render(<DropdownMenu />);
		expect(layerOptions().opened).toBe(false);

		act(() => menuProps().onChange?.(true));
		expect(layerOptions().opened).toBe(true);
		expect(menuProps().opened).toBe(true);

		act(() => layerOptions().onClose());
		expect(menuProps().opened).toBe(false);
	});

	it('leaves Esc, outside clicks and stacking order to the list', () => {
		render(<DropdownMenu />);

		expect(menuProps()).toMatchObject({
			closeOnEscape: false,
			closeOnClickOutside: true,
			zIndex: 200,
			onDismiss: layerOptions().onClose,
		});
	});

	it("follows its caller's open state and tells the caller when to change it", () => {
		const onChange = vi.fn();
		const { rerender } = render(
			<DropdownMenu opened={false} onChange={onChange} />,
		);

		rerender(<DropdownMenu opened onChange={onChange} />);
		expect(layerOptions().opened).toBe(true);

		act(() => layerOptions().onClose());
		expect(onChange).toHaveBeenCalledWith(false);
	});
});
