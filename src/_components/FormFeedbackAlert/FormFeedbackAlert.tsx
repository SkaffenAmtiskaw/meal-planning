import { Alert } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';

interface Props {
	errorMessage: string | undefined;
}

export const FormFeedbackAlert = ({ errorMessage }: Props) => {
	if (!errorMessage) {
		return null;
	}

	return (
		<Alert color="red" icon={<IconAlertCircle />}>
			{errorMessage}
		</Alert>
	);
};
