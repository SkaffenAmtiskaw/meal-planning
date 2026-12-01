import classes from './mealFormModalSize.module.css';

/**
 * The box a modal holding the meal form takes, spread into its ModalShell, so
 * every modal showing the form is the same size. Mantine's own margin leaves a
 * narrower window's box at 90% of its width.
 */
export const mealFormModalSize = {
	size: 1180,
	classNames: { content: classes.content, body: classes.body },
};
