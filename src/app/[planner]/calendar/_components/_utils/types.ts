// Where a shown dish's recipe comes from, with the kinds the meal form's dish sources use.
export type DishSourceKind = 'saved' | 'reference' | 'none';

interface DishLinkTarget {
	href: string;
	// A link that leaves the app, which opens in a new tab.
	external: boolean;
}

// A shown dish's source as `dishSource` reads it: its kind, its link and its source line.
export type ShownDishSource =
	| { kind: 'saved'; link: DishLinkTarget; text: string }
	| { kind: 'reference'; link?: DishLinkTarget; text: string }
	| { kind: 'none' };
