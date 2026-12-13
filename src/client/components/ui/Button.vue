<script setup lang="ts">
/**
 * Native Vue port of be-ui `components/motion/button/base.tsx` (`Button`).
 *
 * Parity with upstream, and where the port differs:
 * - Variant/size classes are verbatim from be-ui (`button.ts`).
 * - Upstream press feedback is `motion/react` `whileTap` + `SPRING_PRESS`
 *   (stiffness 500, damping 30). There is no spring engine here, so the
 *   press is a CSS `transform` transition (120ms, beUI `--ease-out` token)
 *   driven by pointer state — same scale, similar feel, no extra dependency.
 *   The scale is applied via CSSOM (`el.style.transform`), not a `:style`
 *   binding: the app CSP blocks SSR'd style attributes (browser-verified),
 *   while CSSOM assignment is allowed. Transition lives in the global
 *   `.beui-button` class in `styles.css` for the same reason.
 * - Upstream ripple uses `AnimatePresence` enter/exit; here it is a CSS
 *   animation removed on `animationend` (800ms, matching upstream duration).
 *   The `.beui-ripple` keyframes live in `styles.css` because Dulak's Bun
 *   Vue plugin does not support `<style>` blocks in SFCs.
 * - `useReducedMotion` → `prefers-reduced-motion` media query; when set,
 *   both press scale and ripple are disabled (upstream behaviour).
 * - Upstream `sound` prop is omitted: this template has no sound engine.
 *
 * Usage: `<Button type="submit" class="w-full" :disabled="form.processing">`
 * Extra classes/listeners fall through to the root `<button>` (Vue default).
 */
import { ref } from "vue";
import {
	buttonClasses,
	type ButtonSize,
	type ButtonVariant,
} from "./button";
import { useReducedMotion } from "./use-reduced-motion";

const props = withDefaults(
	defineProps<{
		variant?: ButtonVariant;
		size?: ButtonSize;
		/** Scale while pressed. Default 0.97. */
		pressScale?: number;
		/** Spawn a ripple from the press point. Off by default. */
		ripple?: boolean;
		type?: "button" | "submit" | "reset";
		disabled?: boolean;
		/** Merged onto the root (tailwind-merge, last wins). */
		class?: string;
	}>(),
	{
		variant: "primary",
		size: "md",
		pressScale: 0.97,
		ripple: false,
		type: "button",
		disabled: false,
	},
);

type Ripple = { id: number; x: number; y: number; size: number };

const reduce = useReducedMotion();
const ripples = ref<Ripple[]>([]);
let nextId = 0;


function onPointerDown(event: PointerEvent) {
	if (props.disabled) return;
	const el = event.currentTarget as HTMLElement;
	if (!reduce.value) el.style.transform = `scale(${props.pressScale})`;
	if (props.ripple && !reduce.value) {
		const rect = el.getBoundingClientRect();
		const size = Math.max(rect.width, rect.height) * 2;
		ripples.value = [
			...ripples.value,
			{
				id: nextId++,
				x: event.clientX - rect.left,
				y: event.clientY - rect.top,
				size,
			},
		];
	}
}

function release(event: Event) {
	(event.currentTarget as HTMLElement).style.transform = "";
}

function removeRipple(id: number) {
	ripples.value = ripples.value.filter((r) => r.id !== id);
}
</script>

<template>
	<button
		:type="props.type"
		:disabled="props.disabled"
		:class="buttonClasses(props.variant, props.size, props.ripple, props.class)"
		@pointerdown="onPointerDown"
		@pointerup="release"
		@pointerleave="release"
		@pointercancel="release"
	>
		<span
			v-if="props.ripple && !reduce"
			class="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
		>
			<span
				v-for="r in ripples"
				:key="r.id"
				class="beui-ripple absolute rounded-full bg-current"
				:style="{
					left: `${r.x}px`,
					top: `${r.y}px`,
					width: `${r.size}px`,
					height: `${r.size}px`,
				}"
				@animationend="removeRipple(r.id)"
			></span>
		</span>
		<slot />
	</button>
</template>
