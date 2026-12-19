import { AppShellMain } from '@mantine/core';

type Props = {
	children: React.ReactNode;
};

export const MainContent = ({ children }: Props) => (
	<AppShellMain h="100%">{children}</AppShellMain>
);
