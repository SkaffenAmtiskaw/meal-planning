import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useIsMobile } from '@/_hooks';

import { useMealFormModalProps } from './useMealFormModalProps';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const renderProps = (isMobile: boolean) => {
	vi.mocked(useIsMobile).mockReturnValue(isMobile);
	return renderHook(() => useMealFormModalProps()).result.current;
};

describe('useMealFormModalProps', () => {
	it('fills the screen with square corners on a phone', () => {
		expect(renderProps(true)).toMatchObject({ fullScreen: true, radius: 0 });
	});

	it("keeps Mantine's corners on desktop, in a centered box up to 1400px wide", () => {
		expect(renderProps(false)).toMatchObject({
			size: 1400,
			centered: true,
			fullScreen: false,
			radius: undefined,
		});
	});
});
