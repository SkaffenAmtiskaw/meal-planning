import { vi } from 'vitest';

import { notFound as nextNotFound } from 'next/dist/client/components/not-found';
import {
	permanentRedirect as nextPermanentRedirect,
	redirect as nextRedirect,
} from 'next/dist/client/components/redirect';

export const useRouter = vi.fn(() => ({
	push: vi.fn(),
	replace: vi.fn(),
	refresh: vi.fn(),
	back: vi.fn(),
	forward: vi.fn(),
	prefetch: vi.fn(),
	bfcacheId: '',
}));

export const usePathname = vi.fn(() => '');

export const useSearchParams = vi.fn(() => new URLSearchParams());

export const useParams = vi.fn(() => ({}));

export const useSelectedLayoutSegment = vi.fn(() => null);

export const useSelectedLayoutSegments = vi.fn(() => []);

export const redirect = vi.fn(nextRedirect);

export const notFound = vi.fn(nextNotFound);

export const permanentRedirect = vi.fn(nextPermanentRedirect);

export class ReadonlyURLSearchParams extends URLSearchParams {}

export { unstable_rethrow } from 'next/dist/client/components/unstable-rethrow';
