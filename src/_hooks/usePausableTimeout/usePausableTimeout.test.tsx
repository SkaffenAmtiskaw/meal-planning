import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { usePausableTimeout } from './usePausableTimeout';

type Props = {
	onTimeout: () => void;
	duration: number | null;
	timerKey?: unknown;
};

function Timed({ onTimeout, duration, timerKey = 'first' }: Props) {
	const handlers = usePausableTimeout(onTimeout, duration, timerKey);
	return (
		<div data-testid="timed" {...handlers}>
			<button type="button">Inside</button>
			<button type="button">Also inside</button>
		</div>
	);
}

const timed = () => screen.getByTestId('timed');
const inside = () => screen.getByRole('button', { name: 'Inside' });

describe('usePausableTimeout', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('calls onTimeout once the duration passes', () => {
		const onTimeout = vi.fn();
		render(<Timed onTimeout={onTimeout} duration={4000} />);

		act(() => vi.advanceTimersByTime(3999));
		expect(onTimeout).not.toHaveBeenCalled();

		act(() => vi.advanceTimersByTime(1));
		expect(onTimeout).toHaveBeenCalledTimes(1);
	});

	it('never times out with a null duration', () => {
		const onTimeout = vi.fn();
		render(<Timed onTimeout={onTimeout} duration={null} />);

		act(() => vi.advanceTimersByTime(60_000));

		expect(onTimeout).not.toHaveBeenCalled();
	});

	it('pauses while the pointer is on the element, and starts the full duration again once it leaves', () => {
		const onTimeout = vi.fn();
		render(<Timed onTimeout={onTimeout} duration={4000} />);
		act(() => vi.advanceTimersByTime(3000));

		fireEvent.pointerEnter(timed());
		act(() => vi.advanceTimersByTime(10_000));
		expect(onTimeout).not.toHaveBeenCalled();

		fireEvent.pointerLeave(timed());
		act(() => vi.advanceTimersByTime(3999));
		expect(onTimeout).not.toHaveBeenCalled();
		act(() => vi.advanceTimersByTime(1));
		expect(onTimeout).toHaveBeenCalledTimes(1);
	});

	it('pauses while focus is inside the element, and starts the full duration again once it leaves', () => {
		const onTimeout = vi.fn();
		render(
			<>
				<Timed onTimeout={onTimeout} duration={4000} />
				<button type="button">Outside</button>
			</>,
		);

		act(() => inside().focus());
		act(() => vi.advanceTimersByTime(10_000));
		expect(onTimeout).not.toHaveBeenCalled();

		act(() => screen.getByRole('button', { name: 'Outside' }).focus());
		act(() => vi.advanceTimersByTime(3999));
		expect(onTimeout).not.toHaveBeenCalled();
		act(() => vi.advanceTimersByTime(1));
		expect(onTimeout).toHaveBeenCalledTimes(1);
	});

	it('stays paused while focus moves between controls inside the element', () => {
		const onTimeout = vi.fn();
		render(<Timed onTimeout={onTimeout} duration={4000} />);
		act(() => inside().focus());

		act(() => screen.getByRole('button', { name: 'Also inside' }).focus());
		act(() => vi.advanceTimersByTime(10_000));

		expect(onTimeout).not.toHaveBeenCalled();
	});

	it('stays paused while the pointer is on it after focus leaves', () => {
		const onTimeout = vi.fn();
		render(<Timed onTimeout={onTimeout} duration={4000} />);
		fireEvent.pointerEnter(timed());
		act(() => inside().focus());

		act(() => inside().blur());
		act(() => vi.advanceTimersByTime(10_000));

		expect(onTimeout).not.toHaveBeenCalled();
	});

	it('starts over with a new key', () => {
		const onTimeout = vi.fn();
		const { rerender } = render(
			<Timed onTimeout={onTimeout} duration={4000} timerKey="first" />,
		);
		act(() => vi.advanceTimersByTime(3000));

		rerender(<Timed onTimeout={onTimeout} duration={4000} timerKey="second" />);
		act(() => vi.advanceTimersByTime(3999));
		expect(onTimeout).not.toHaveBeenCalled();

		act(() => vi.advanceTimersByTime(1));
		expect(onTimeout).toHaveBeenCalledTimes(1);
	});

	it('forgets the pointer and focus with a new key, since the element they were on has gone', () => {
		const onTimeout = vi.fn();
		const { rerender } = render(
			<Timed onTimeout={onTimeout} duration={4000} timerKey="first" />,
		);
		fireEvent.pointerEnter(timed());
		act(() => inside().focus());

		rerender(<Timed onTimeout={onTimeout} duration={4000} timerKey="second" />);
		act(() => vi.advanceTimersByTime(4000));

		expect(onTimeout).toHaveBeenCalledTimes(1);
	});

	it('calls the latest onTimeout', () => {
		const first = vi.fn();
		const latest = vi.fn();
		const { rerender } = render(<Timed onTimeout={first} duration={4000} />);

		rerender(<Timed onTimeout={latest} duration={4000} />);
		act(() => vi.advanceTimersByTime(4000));

		expect(first).not.toHaveBeenCalled();
		expect(latest).toHaveBeenCalledTimes(1);
	});
});
