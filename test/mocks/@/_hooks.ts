/**
 * Shared mock for @/_hooks.
 *
 * Usage in a test file:
 *   vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
 *
 * Default implementations survive `vi.resetAllMocks()`. Use
 * `vi.mocked(useFormFeedback).mockReturnValueOnce(...)` etc. to override for a single test.
 */

import { vi } from 'vitest';

import { type ReactNode, type RefObject, useState } from 'react';

import { DateTime } from 'luxon';

import { makeKnownDay } from '#builders/viewerDay';
import type { AsyncStatus } from '@/_hooks/useAsyncStatus';
import type { Status } from '@/_hooks/useFormFeedback';
import type {
	HoldTopItem,
	UseHoldTopItemOptions,
} from '@/_hooks/useHoldTopItem';
import type { Layer, LayerOptions } from '@/_hooks/useLayer';
import type { ListHighlightHandlers } from '@/_hooks/useListHighlight';
import type { UseOnVisibleOptions } from '@/_hooks/useOnVisible';
import type {
	ScrollToItem,
	UseScrollToItemOptions,
} from '@/_hooks/useScrollToItem';
import type { UndoBar } from '@/_hooks/useSnackbar';
import type { UseSwipeOptions } from '@/_hooks/useSwipe';
import type { ViewerDay } from '@/_hooks/useTimeZone';
import type {
	TopmostItem,
	UseTopmostItemOptions,
} from '@/_hooks/useTopmostItem';
import type { ActionResult } from '@/_utils/actionResult';
import { type DateStyle, formatDate } from '@/_utils/formatDate';

const idle: Status = 'idle';

export const useFormFeedback = vi.fn(() => ({
	status: idle,
	countdown: 0,
	errorMessage: undefined as string | undefined,
	wrap:
		<TArgs extends unknown[], TData>(
			fn: (
				...args: TArgs
			) => Promise<{ ok: boolean; data?: TData; error?: string }>,
			onSuccess?: (data: TData) => void,
		) =>
		async (...args: TArgs): Promise<void> => {
			const result = await fn(...args);
			if (result.ok && onSuccess) {
				onSuccess(result.data as TData);
			}
		},
	reset: vi.fn(),
}));

export const useAsyncStatus = vi.fn(() => {
	const [status, setStatus] = useState<AsyncStatus>('idle');
	const [error, setError] = useState<string | null>(null);

	const run = async <T>(
		fn: () => Promise<ActionResult<T>>,
		onSuccess?: (data: T) => void,
	) => {
		setStatus('loading');
		setError(null);
		try {
			const result = await fn();
			if (result.ok) {
				setStatus('success');
				onSuccess?.(result.data);
			} else {
				setStatus('error');
				setError(result.error || 'An unexpected error occurred');
			}
			return result;
		} catch (exception) {
			setStatus('error');
			setError((exception as Error).message);
			return undefined;
		}
	};

	const reset = () => {
		setStatus('idle');
		setError(null);
	};

	return { status, error, run, reset };
});

export const useEditMode = vi.fn((initial = false) => {
	const [editing, setEditing] = useState(initial);

	return [
		editing,
		{
			enterEditing: vi.fn(() => setEditing(true)),
			exitEditing: vi.fn(() => setEditing(false)),
		},
	];
});

export const useAsyncButton = vi.fn(() => {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const run = async <T>(fn: () => Promise<T>) => {
		setLoading(true);
		setError(null);
		try {
			const result = await fn();
			setLoading(false);
			return result;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'An error occurred');
			setLoading(false);
			// Don't re-throw - error is available via error state
		}
	};

	return { loading, error, run };
});

// A layer on top of the list, for a test that gives useLayer its own `close` to spy on.
export const makeLayer = (close: () => void): Layer => ({
	id: 'layer',
	props: { closeOnEscape: false, closeOnClickOutside: true, zIndex: 200 },
	close,
	boxRef: { current: null },
});

/**
 * A layer whose close is its own `onClose`. A test checks what a layer reports
 * with: expect(useLayer).toHaveBeenLastCalledWith({ opened: true, onClose }).
 */
export const useLayer = vi.fn(
	({ onClose }: LayerOptions): Layer => makeLayer(onClose),
);

export const LayerProvider = vi.fn(
	({ children }: { children: ReactNode; value: unknown }) => children,
);

export const LayersProvider = vi.fn(
	({ children }: { children: ReactNode }) => children,
);

/**
 * Nothing covers the page by default. Every render gets the same function back, so a test covers it with:
 *   vi.mocked(vi.mocked(usePageCoverCheck)()).mockReturnValue(true);
 */
const isPageCovered = vi.fn(() => false);
export const usePageCoverCheck = vi.fn(() => isPageCovered);

/**
 * Leaves at once by default, as with nothing to lose. A test asks first by returning its own value:
 *   vi.mocked(useDiscardConfirm).mockReturnValue({ requestLeave, confirmProps })
 */
export const useDiscardConfirm = vi.fn(
	(_changed: boolean, onLeave: () => void) => ({
		requestLeave: onLeave,
		confirmProps: { opened: false, onConfirm: onLeave, onClose: vi.fn() },
	}),
);

/**
 * A test checks what content holds with: expect(useCloseOverride).toHaveBeenLastCalledWith(true, expect.any(Function)),
 * and closes the layer by calling the `onClose` it was given:
 *   act(() => vi.mocked(useCloseOverride).mock.lastCall?.[1]());
 */
export const useCloseOverride = vi.fn(
	(_active: boolean, _onClose: () => void) => {},
);

/**
 * A test checks what content holds with: expect(useEscapeHold).toHaveBeenLastCalledWith(true),
 * or (true, expect.any(Function)) for content that passes `onEscape`,
 * and presses Esc by calling the `onEscape` it was given:
 *   act(() => vi.mocked(useEscapeHold).mock.lastCall?.[1]?.());
 */
export const useEscapeHold = vi.fn(
	(_held: boolean, _onEscape?: () => void) => {},
);

// A test checks what content holds with: expect(useOutsideClickHold).toHaveBeenLastCalledWith(true)
export const useOutsideClickHold = vi.fn((_held: boolean) => {});

export const IsMobileProvider = vi.fn(
	({ children }: { children: ReactNode; guess: boolean }) => children,
);

export const useIsMobile = vi.fn(() => false);

// Handlers a test can spy on, for useListHighlight's mock or a test's own return value.
export const listHighlightHandlers = (): ListHighlightHandlers => ({
	moveNext: vi.fn(),
	movePrevious: vi.fn(),
	highlight: vi.fn(),
	itemRef: vi.fn(() => vi.fn()),
});

/**
 * The first item highlighted. A test moves it by calling the handlers it was given:
 *   vi.mocked(useListHighlight).mock.results[0].value[1].moveNext
 * or sets another index: vi.mocked(useListHighlight).mockReturnValue([2, listHighlightHandlers()])
 */
export const useListHighlight = vi.fn(
	(): [number | null, ListHighlightHandlers] => [0, listHighlightHandlers()],
);

/**
 * A test checks a message through the hook's `show`:
 *   expect(vi.mocked(useSnackbar).mock.results[0].value.show).toHaveBeenCalledWith(...)
 * or gives the hook its own: vi.mocked(useSnackbar).mockReturnValue({ show })
 */
export const useSnackbar = vi.fn(() => ({ show: vi.fn() }));

/**
 * Every render gets the same function back, so a test reads the bar it was given, and runs its Undo, from it:
 *   const bar = vi.mocked(vi.mocked(useUndoBar)()).mock.lastCall?.[0];
 */
const showUndoBar = vi.fn((_bar: UndoBar) => {});
export const useUndoBar = vi.fn(() => showUndoBar);

export const SnackbarProvider = vi.fn(
	({ children }: { children: ReactNode }) => children,
);

export const SnackbarSlot = vi.fn(() => null);

/**
 * Every render gets the same function back, so a test checks what was said through it:
 *   expect(vi.mocked(useAnnounce)()).toHaveBeenCalledWith('Moved …')
 */
const announce = vi.fn((_message: string) => {});
export const useAnnounce = vi.fn(() => announce);

export const AnnounceProvider = vi.fn(
	({ children }: { children: ReactNode }) => children,
);

export const useFocusOnExpand = vi.fn(() => ({
	ref: { current: null },
	requestFocus: vi.fn(),
}));

/**
 * A test swipes by calling the `onSwipe` it was given:
 *   act(() => vi.mocked(useSwipe).mock.lastCall?.[0].onSwipe('left'));
 */
export const useSwipe = vi.fn((_options: UseSwipeOptions) => vi.fn());

// Every item can be scrolled to the top by default.
export const useScrollToItem = vi.fn(
	<K>(
		_regionRef: RefObject<HTMLElement | null>,
		_options?: UseScrollToItemOptions,
	): ScrollToItem<K> => ({
		itemRef: vi.fn(() => vi.fn()),
		scrollTo: vi.fn(),
		canScrollTo: vi.fn(() => true),
		items: { current: new Map() },
	}),
);

/**
 * A test brings the element into view by calling the `onVisible` it was given:
 *   act(() => vi.mocked(useOnVisible).mock.lastCall?.[1]());
 */
export const useOnVisible = vi.fn(
	(
		_ref: RefObject<HTMLElement | null>,
		_onVisible: () => void,
		_options: UseOnVisibleOptions,
	) => {},
);

/**
 * A test reports the topmost item by calling the `onChange` it was given:
 *   act(() => vi.mocked(useTopmostItem).mock.lastCall?.[2].onChange('2024-06-15'));
 */
export const useTopmostItem = vi.fn(
	<K>(
		_regionRef: RefObject<HTMLElement | null>,
		_items: RefObject<ReadonlyMap<K, HTMLElement>>,
		_options: UseTopmostItemOptions<K>,
	): TopmostItem => ({ recheck: vi.fn() }),
);

/**
 * A test checks which put-back a change carries by giving the hold its own:
 *   vi.mocked(useHoldTopItem<string>).mockReturnValue(vi.fn(() => putBack));
 */
export const useHoldTopItem = vi.fn(
	<K>(
		_regionRef: RefObject<HTMLElement | null>,
		_items: RefObject<ReadonlyMap<K, HTMLElement>>,
		_options?: UseHoldTopItemOptions,
	): HoldTopItem => vi.fn(() => vi.fn()),
);

export const TimeZoneProvider = vi.fn(
	({ children }: { children: ReactNode }) => children,
);

/**
 * A known zone by default, formatting in UTC. A test of the unknown zone sets:
 *   vi.mocked(useViewerZoneFormat).mockReturnValue({ isKnown: false, format: ... });
 */
export const useViewerZoneFormat = vi.fn(() => ({
	isKnown: true,
	format: (isoDateTime: string, style: DateStyle) =>
		formatDate(DateTime.fromISO(isoDateTime, { zone: 'UTC' }), style),
}));

/**
 * A known day by default. A test sets another with the `#builders/viewerDay` builders:
 *   vi.mocked(useToday).mockReturnValue(makeKnownDay(today));
 */
export const useToday = vi.fn(
	(): ViewerDay => makeKnownDay(DateTime.now().startOf('day')),
);

/** Gives the `useToday` mock's day, so a test sets the day once for both. */
export const useTodayOrThrow = vi.fn((): DateTime => {
	const { today } = useToday();
	if (!today) {
		throw new Error('useTodayOrThrow() was called while the day is unknown.');
	}
	return today;
});
