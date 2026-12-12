'use client';

import { useSessionRefresh } from './useSessionRefresh';

type Props = {
	children: React.ReactNode;
};

export const SessionRefreshWrapper = ({ children }: Props) => {
	useSessionRefresh();

	return children;
};
