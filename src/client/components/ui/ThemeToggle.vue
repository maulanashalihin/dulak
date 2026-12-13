<script setup lang="ts">
/**
 * Native Vue port of be-ui `theme-toggle.tsx` (`ThemeToggle`).
 *
 * Behaviour mirrors upstream: clicking toggles light/dark inside a View
 * Transition reveal — `rectangle` (clip from `--beui-vt-from`), `circle` /
 * `circle-blur` (clip circle from `--beui-vt-origin`), or `blinds` (slat
 * mask sweep over the whole viewport). The VT CSS is static in
 * `tailwind.css` (upstream injects a `<style>` at runtime; Dulak's CSP
 * blocks that — same deviation as dulak-beui).
 *
 * Theme state is owned by the parent via `v-model` (`"light" | "dark"`):
 * the toggle emits the next theme inside the transition callback and
 * awaits `nextTick()` so the parent's watcher (which applies
 * `data-theme`/`.dark`/persistence) flushes before the browser captures
 * the new snapshot. Reduced motion or no `startViewTransition` support
 * falls back to an instant toggle (upstream behaviour).
 *
 * Icon swap is a CSS blur/scale entrance (`.beui-theme-icon-in` in
 * `styles.css`) standing in for upstream's ActionSwapIcon blur animation.
 */
import { computed, nextTick } from "vue";
import { useReducedMotion } from "./use-reduced-motion";
import { cn } from "./utils";

export type Theme = "light" | "dark";
export type ThemeVariant = "rectangle" | "circle" | "circle-blur" | "blinds";
export type RectStart =
	| "top-left"
	| "top-right"
	| "bottom-left"
	| "bottom-right"
	| "center"
	| "bottom-up";

const RECT_FROM: Record<RectStart, string> = {
	"top-left": "inset(0 100% 100% 0)",
	"top-right": "inset(0 0 100% 100%)",
	"bottom-left": "inset(100% 100% 0 0)",
	"bottom-right": "inset(100% 0 0 100%)",
	center: "inset(50% 50% 50% 50%)",
	"bottom-up": "inset(100% 0 0 0)",
};

const CIRCLE_ORIGIN: Record<RectStart, string> = {
	"top-left": "0% 0%",
	"top-right": "100% 0%",
	"bottom-left": "0% 100%",
	"bottom-right": "100% 100%",
	center: "50% 50%",
	"bottom-up": "50% 100%",
};

const props = withDefaults(
	defineProps<{
		/** Current theme (`v-model`). */
		modelValue: Theme;
		/** Reveal shape. Default: "rectangle". */
		variant?: ThemeVariant;
		/** Origin direction for the reveal. Default: "bottom-up". */
		start?: RectStart;
		/** Classes merged onto the sun/moon icons. Default: "size-4". */
		iconClass?: string;
		/** Override built-in accessible names. */
		labels?: { switchToLight?: string; switchToDark?: string };
		/** Merged onto the button (tailwind-merge, last wins). */
		class?: string;
	}>(),
	{ variant: "rectangle", start: "bottom-up", iconClass: "size-4" },
);

const emit = defineEmits<{ "update:modelValue": [value: Theme] }>();

const reduce = useReducedMotion();

const isDark = computed(() => props.modelValue === "dark");
const ariaLabel = computed(() =>
	isDark.value
		? (props.labels?.switchToLight ?? "Switch to light mode")
		: (props.labels?.switchToDark ?? "Switch to dark mode"),
);

type ViewTransition = { finished: Promise<void> };
type ViewTransitionDocument = Document & {
	startViewTransition: (
		callback: () => Promise<void> | void,
	) => ViewTransition;
};

function toggle() {
	const next: Theme = isDark.value ? "light" : "dark";
	const apply = () => emit("update:modelValue", next);

	if (
		reduce.value ||
		typeof document === "undefined" ||
		!("startViewTransition" in document)
	) {
		apply();
		return;
	}

	const root = document.documentElement;
	if (props.variant === "rectangle") {
		root.style.setProperty("--beui-vt-from", RECT_FROM[props.start]);
		root.dataset.beuiVt = "rect";
	} else if (props.variant === "blinds") {
		// Slats sweep the whole viewport; there is no origin point to set.
		root.dataset.beuiVt = "blinds";
	} else {
		root.style.setProperty("--beui-vt-origin", CIRCLE_ORIGIN[props.start]);
		root.dataset.beuiVt = props.variant;
	}

	const vt = (document as ViewTransitionDocument).startViewTransition(
		async () => {
			apply();
			// Let the parent's theme watcher flush (applies data-theme/.dark)
			// before the browser captures the new snapshot.
			await nextTick();
		},
	);
	vt.finished.finally(() => {
		delete root.dataset.beuiVt;
	});
}
</script>

<template>
	<button
		type="button"
		:aria-label="ariaLabel"
		:class="cn('flex items-center justify-center', props.class)"
		@click="toggle"
	>
		<svg
			v-if="isDark"
			:class="cn('beui-theme-icon-in', props.iconClass)"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="4" />
			<path
				d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
			/>
		</svg>
		<svg
			v-else
			:class="cn('beui-theme-icon-in', props.iconClass)"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
		</svg>
	</button>
</template>
