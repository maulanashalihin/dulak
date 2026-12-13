import { onBeforeUnmount, onMounted, ref, type Ref } from "vue";

/**
 * Reactive `prefers-reduced-motion` flag, SSR-safe: starts `false` during
 * setup/render (server has no `window`), resolves on mount, and tracks
 * live changes — the Vue equivalent of be-ui's `useReducedMotion()`.
 */
export function useReducedMotion(): Ref<boolean> {
	const reduce = ref(false);
	let mq: MediaQueryList | null = null;

	function onChange(event: MediaQueryListEvent) {
		reduce.value = event.matches;
	}

	onMounted(() => {
		if (typeof matchMedia === "undefined") return;
		mq = matchMedia("(prefers-reduced-motion: reduce)");
		reduce.value = mq.matches;
		mq.addEventListener("change", onChange);
	});

	onBeforeUnmount(() => {
		mq?.removeEventListener("change", onChange);
	});

	return reduce;
}
