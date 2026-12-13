<script setup lang="ts">
/**
 * Native Vue port of be-ui `components/motion/button/base.tsx` (`ButtonLink`).
 * Same press behaviour as `Button.vue`; renders a plain `<a>`.
 * Note: plain anchor = full page load. Inside Inertia pages that navigate
 * with `<Link>`, prefer porting the link wrapper before adopting this for
 * in-app navigation (fine for external / auth-redirect anchors).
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
		href: string;
		variant?: ButtonVariant;
		size?: ButtonSize;
		/** Scale while pressed. Default 0.97. */
		pressScale?: number;
		/** Merged onto the root (tailwind-merge, last wins). */
		class?: string;
	}>(),
	{ variant: "primary", size: "md", pressScale: 0.97 },
);

const reduce = useReducedMotion();


function onPointerDown(event: PointerEvent) {
	if (!reduce.value) {
		(event.currentTarget as HTMLElement).style.transform =
			`scale(${props.pressScale})`;
	}
}

function release(event: Event) {
	(event.currentTarget as HTMLElement).style.transform = "";
}
</script>

<template>
	<a
		:href="props.href"
		:class="buttonClasses(props.variant, props.size, false, props.class)"
		@pointerdown="onPointerDown"
		@pointerup="release"
		@pointerleave="release"
		@pointercancel="release"
	>
		<slot />
	</a>
</template>
