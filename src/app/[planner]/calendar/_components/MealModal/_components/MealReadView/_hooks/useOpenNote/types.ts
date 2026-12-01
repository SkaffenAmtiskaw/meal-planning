export type NoteDraft = { dishId: string; text: string };

export type OpenNote = {
	draft: NoteDraft | null;
	closedDishId: string | null;
	openNote: (dishId: string, text: string) => void;
	setText: (text: string) => void;
	closeNote: () => void;
};
