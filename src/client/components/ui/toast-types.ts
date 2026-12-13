/** Shared toast types for `use-toast-stack.svelte.ts` (runtime) and
 *  `ToastStack.svelte`. Kept in a plain `.ts` module: the runtime file
 *  must stay annotation-free JS (Bun Svelte plugin has no TS transform),
 *  and importing `./use-toast-stack.svelte` resolves the runtime file,
 *  not its sibling `.d.ts`, for type-only imports. */

export type ToastStatus = "neutral" | "info" | "loading" | "success" | "error";

export type Toast = {
	/** Unique key, used to update or dismiss the toast. */
	id: string;
	/** Main line. */
	title: string;
	/** Muted second line. */
	description?: string;
	/** Icon + colour tone. Default: "neutral". */
	status?: ToastStatus;
	/** Optional button shown under the description. */
	action?: { label: string; onClick: (toast: Toast) => void };
	/** Ms before auto-dismiss; 0 keeps it open. Default: stack default. */
	duration?: number;
	/** Set to false to hide the close button. Default: true. */
	dismissible?: boolean;
};

export type ToastInput = Omit<Toast, "id"> & { id?: string };
