/**
 * Types for `useToastStack` (runtime in `use-toast-stack.svelte.ts`).
 * Kept in a declaration file because Dulak's Bun Svelte plugin compiles
 * `.svelte.ts` modules without a TS transform — annotations there fail
 * the build parse. Shared shapes live in `./toast-types` (import types
 * from there directly; `./use-toast-stack.svelte` resolves the runtime
 * file, whose exports carry no types for importers).
 */
import type { Toast, ToastInput } from "./toast-types";

export type { Toast, ToastInput, ToastStatus } from "./toast-types";

export type UseToastStackOptions = {
	/** Ms before a toast without its own `duration` closes. Default: 4200 */
	defaultDuration?: number;
	/** Most toasts kept. Older ones drop off. Default: 5 */
	limit?: number;
};

export type UseToastStack = {
	toasts: Toast[];
	showToast: (input: ToastInput) => string;
	dismissToast: (id: string) => void;
	pause: (id: string) => void;
	resume: (id: string) => void;
};

export declare function useToastStack(
	options?: UseToastStackOptions,
): UseToastStack;
