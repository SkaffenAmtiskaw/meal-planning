import type { ReactNode } from 'react';

import { Box, Center, Image, Stack } from '@mantine/core';

interface AuthLayoutRootProps {
	children: ReactNode;
}

export const AuthLayoutRoot: React.FC<AuthLayoutRootProps> = ({ children }) => {
	return (
		<Box bg="navy.5" mih="100vh">
			<Center h="100vh" p="md">
				<Stack bg="chalk.5" p="xl" align="center" bdrs="md" maw={400} w="100%">
					<Image
						src="/weeknight-login.svg"
						alt="weeknight"
						w={200}
						h={50}
						fit="contain"
					/>
					{children}
				</Stack>
			</Center>
		</Box>
	);
};
