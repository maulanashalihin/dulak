import { ref, type Ref } from "vue";

/**
 * Toast state for the simplified beUI toast stack (`ui/ToastStack.vue`),
 * mirroring be-ui's `useAnimatedToastStack` surface (show/dismiss/pause/
 * resume, `defaultDuration` 4200ms, `limit` 5) without the morphing
 * island/swipe machinery. Pause/resume track remaining time so hovering
 * a toast holds it open (upstream behaviour).
 */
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

type InternalToast = Toast & {
	remaining: number;
	startedAt: number;
	paused: boolean;
	timer: ReturnType<typeof setTimeout> | null;
};

export function useToastStack(
	options: { defaultDuration?: number; limit?: number } = {},
): {
	toasts: Ref<InternalToast[]>;
	showToast: (input: ToastInput) => string;
	dismissToast: (id: string) => void;
	pause: (id: string) => void;
	resume: (id: string) => void;
} {
	const defaultDuration = options.defaultDuration ?? 4200;
	const limit = options.limit ?? 5;
	const toasts = ref<InternalToast[]>([]);
	let seq = 0;

	function clearTimer(toast: InternalToast) {
		if (toast.timer) clearTimeout(toast.timer);
		toast.timer = null;
	}

	function schedule(toast: InternalToast) {
		clearTimer(toast);
		const duration = toast.duration ?? defaultDuration;
		if (!duration) return;
		toast.startedAt = Date.now();
		toast.remaining = duration;
		toast.paused = false;
		toast.timer = setTimeout(() => dismissToast(toast.id), duration);
	}

	function showToast(input: ToastInput): string {
		const id = input.id ?? `toast-${++seq}`;
		const existing = toasts.value.find((t) => t.id === id);
		if (existing) {
			Object.assign(existing, input, { id });
			schedule(existing);
			return id;
		}
		const toast: InternalToast = {
			...input,
			id,
			remaining: 0,
			startedAt: 0,
			paused: false,
			timer: null,
		};
		toasts.value.push(toast);
		while (toasts.value.length > limit) {
			const oldest = toasts.value[0];
			if (oldest) dismissToast(oldest.id);
			else break;
		}
		schedule(toast);
		return id;
	}

	function dismissToast(id: string) {
		const idx = toasts.value.findIndex((t) => t.id === id);
		if (idx === -1) return;
		const toast = toasts.value[idx];
		if (toast) clearTimer(toast);
		toasts.value.splice(idx, 1);
	}

	function pause(id: string) {
		const toast = toasts.value.find((t) => t.id === id);
		if (!toast || toast.paused || !toast.timer) return;
		toast.remaining = Math.max(0, toast.remaining - (Date.now() - toast.startedAt));
		clearTimer(toast);
		toast.paused = true;
	}

	function resume(id: string) {
		const toast = toasts.value.find((t) => t.id === id);
		if (!toast || !toast.paused) return;
		toast.paused = false;
		const duration = toast.duration ?? defaultDuration;
		if (!duration) return;
		toast.startedAt = Date.now();
		toast.timer = setTimeout(() => dismissToast(id), toast.remaining);
	}

	return { toasts, showToast, dismissToast, pause, resume };
}
