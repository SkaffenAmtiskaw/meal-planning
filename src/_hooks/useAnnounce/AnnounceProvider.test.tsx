import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useEffect, useState } from 'react';

import { AnnounceProvider } from './AnnounceProvider';
import { useAnnounce } from './useAnnounce';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

let announce: ReturnType<typeof useAnnounce> = () => {};
const Announcer = () => {
	announce = useAnnounce();
	return null;
};

const renderProvider = () =>
	render(
		<AnnounceProvider>
			<Announcer />
		</AnnounceProvider>,
	);

describe('AnnounceProvider', () => {
	it('puts the message in a polite live region', () => {
		renderProvider();

		act(() => announce('Moved Dinner before Lunch'));

		expect(screen.getByRole('status').textContent).toBe(
			'Moved Dinner before Lunch',
		);
	});

	it('replaces the message with a new node when the same words are announced again, so they are read again', () => {
		renderProvider();
		act(() => announce('Moved Dinner before Lunch'));
		const first = screen.getByText('Moved Dinner before Lunch');

		act(() => announce('Moved Dinner before Lunch'));

		expect(screen.getByText('Moved Dinner before Lunch')).not.toBe(first);
	});

	it('puts the message in the region after the effects of the update that announced it, so focus moved there lands first', () => {
		const regionAtEffect: string[] = [];
		let moveFocus: () => void = () => {};
		const FocusMover = () => {
			const [request, setRequest] = useState(0);
			moveFocus = () => setRequest((count) => count + 1);
			useEffect(() => {
				if (request > 0) {
					regionAtEffect.push(screen.getByRole('status').textContent ?? '');
				}
			}, [request]);
			return null;
		};
		render(
			<AnnounceProvider>
				<Announcer />
				<FocusMover />
			</AnnounceProvider>,
		);

		act(() => {
			announce('Moved Dinner before Lunch');
			moveFocus();
		});

		expect(regionAtEffect).toEqual(['']);
		expect(screen.getByRole('status').textContent).toBe(
			'Moved Dinner before Lunch',
		);
	});
});
