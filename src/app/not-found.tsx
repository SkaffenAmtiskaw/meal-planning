import { Center, Stack, Text, Title } from '@mantine/core';

import { LinkButton } from '@/_components';

/** Shown for every 404: an unknown URL, or a page that calls `notFound()`. */
export default function NotFound() {
	return (
		<Center h="100vh">
			<Stack align="center">
				<Title order={2}>Page not found</Title>
				<Text>This page doesn't exist, or you don't have access to it.</Text>
				<LinkButton href="/">Go home</LinkButton>
			</Stack>
		</Center>
	);
}
