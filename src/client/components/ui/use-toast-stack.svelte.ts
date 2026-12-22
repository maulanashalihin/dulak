// @ts-nocheck — runtime is annotation-free JS on purpose: Dulak's Bun
// Svelte plugin runs compileModule without a TS transform, so type
// annotations here fail the build parse. Types live in the sibling
// `use-toast-stack.svelte.d.ts` (svelte-check resolves them for callers).

/**
 * Toast state for the simplified beUI toast stack (`ui/ToastStack.svelte`),
 * mirroring be-ui's `useAnimatedToastStack` surface (show/dismiss/pause/
 * resume, `defaultDuration` 4200ms, `limit` 5) without the morphing
 * island/swipe machinery. Pause/resume track remaining time so hovering
 * a toast holds it open (upstream behaviour).
 */
export function useToastStack(options = {}) {
	const defaultDuration = options.defaultDuration ?? 4200
	const limit = options.limit ?? 5
	// eslint-disable-next-line prefer-const -- Svelte rune state: reassigned for reactivity
	let toasts = $state([])
	let seq = 0

	function clearTimer(toast) {
		if (toast.timer) clearTimeout(toast.timer)
		toast.timer = null
	}

	function schedule(toast) {
		clearTimer(toast)
		const duration = toast.duration ?? defaultDuration
		if (!duration) return
		toast.startedAt = Date.now()
		toast.remaining = duration
		toast.paused = false
		toast.timer = setTimeout(() => dismissToast(toast.id), duration)
	}

	function showToast(input) {
		const id = input.id ?? `toast-${++seq}`
		const existing = toasts.find((t) => t.id === id)
		if (existing) {
			Object.assign(existing, input, { id })
			schedule(existing)
			return id
		}
		const toast = {
			...input,
			id,
			remaining: 0,
			startedAt: 0,
			paused: false,
			timer: null,
		}
		toasts.push(toast)
		while (toasts.length > limit) {
			const oldest = toasts[0]
			if (oldest) dismissToast(oldest.id)
			else break
		}
		schedule(toast)
		return id
	}

	function dismissToast(id) {
		const idx = toasts.findIndex((t) => t.id === id)
		if (idx === -1) return
		const toast = toasts[idx]
		if (toast) clearTimer(toast)
		toasts.splice(idx, 1)
	}

	function pause(id) {
		const toast = toasts.find((t) => t.id === id)
		if (!toast || toast.paused || !toast.timer) return
		toast.remaining = Math.max(
			0,
			toast.remaining - (Date.now() - toast.startedAt),
		)
		clearTimer(toast)
		toast.paused = true
	}

	function resume(id) {
		const toast = toasts.find((t) => t.id === id)
		if (!toast || !toast.paused) return
		toast.paused = false
		const duration = toast.duration ?? defaultDuration
		if (!duration) return
		toast.startedAt = Date.now()
		toast.timer = setTimeout(() => dismissToast(id), toast.remaining)
	}

	return { toasts, showToast, dismissToast, pause, resume }
}
