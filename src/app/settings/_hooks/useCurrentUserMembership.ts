'use client';

import { useCallback, useEffect, useState } from 'react';

import { getUser } from '@/_actions/user';

interface UseCurrentUserMembershipResult {
	isOwner: boolean;
	loading: boolean;
	error: string | null;
}

export const useCurrentUserMembership = (
	plannerId: string,
): UseCurrentUserMembershipResult => {
	const [isOwner, setIsOwner] = useState(false);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const fetchData = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const currentUser = await getUser();

			const currentUserMembership = currentUser?.planners.find(
				(p) => p.planner === plannerId,
			);
			setIsOwner(currentUserMembership?.accessLevel === 'owner');
		} catch {
			setError('Failed to load user data');
			setIsOwner(false);
		} finally {
			setLoading(false);
		}
	}, [plannerId]);

	useEffect(() => {
		fetchData();
	}, [fetchData]);

	return {
		isOwner,
		loading,
		error,
	};
};
