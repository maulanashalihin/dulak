<script setup lang="ts">
/**
 * Native Vue port of be-ui `components/motion/input.tsx` (`Input`).
 *
 * Classes and behaviour mirror upstream: pill field (`h-11 rounded-full`),
 * focused ring (`border-foreground/40 ring-2 ring-ring/40`), error ring +
 * shake, success check draw, reserved error line, left/right icon slots.
 *
 * Port differences (no `motion/react` here):
 * - Shake, check-draw and error entrance are CSS animations in
 *   `styles.css` (`.beui-input-shake`, `.beui-input-check`,
 *   `.beui-input-error`) — the Dulak Vue plugin rejects `<style>` in SFCs.
 * - `useReducedMotion` → shared `useReducedMotion()` composable
 *   (`prefers-reduced-motion`, live-updated). CSS media query in
 *   `styles.css` also disables these animations.
 * - Value is `v-model` (`modelValue` / `update:modelValue`).
 * - Success icon uses `text-success` (upstream `text-(--color-success)`).
 */
import { computed, ref, useId, useSlots, watch } from "vue";
import { useReducedMotion } from "./use-reduced-motion";
import { cn } from "./utils";

export type InputClassNames = {
	root?: string;
	label?: string;
	field?: string;
	input?: string;
	leftIcon?: string;
	rightIcon?: string;
	successIcon?: string;
	errorMessage?: string;
};

const props = withDefaults(
	defineProps<{
		/** Text shown above the field, tied to it as its label. */
		label?: string;
		/** Field text (`v-model`). */
		modelValue?: string;
		/** Error: truthy triggers shake + red border; a string also shows. */
		error?: string | boolean;
		/** Reserve one message line so validation does not shift content. */
		reserveErrorLine?: boolean;
		/** Shows a success check in place of the right icon slot. */
		success?: boolean;
		disabled?: boolean;
		id?: string;
		type?: string;
		name?: string;
		autocomplete?: string;
		placeholder?: string;
		required?: boolean;
		readonly?: boolean;
		/** Per-part class overrides, merged last (tailwind-merge). */
		classNames?: InputClassNames;
	}>(),
	{ reserveErrorLine: false, success: false, disabled: false },
);

const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const slots = useSlots();
const generatedId = useId();
const id = computed(() => props.id ?? generatedId);

const focused = ref(false);
const reduce = useReducedMotion();
const shaking = ref(false);

const hasError = computed(() => Boolean(props.error));
const errorMessage = computed(() =>
	typeof props.error === "string" ? props.error : null,
);
const hasRightSlot = computed(() => Boolean(slots.rightIcon));


// Shake the field when an error appears (upstream: `animate()` x keyframes).
watch(hasError, (val) => {
	if (val && !reduce.value) shaking.value = true;
});

function onInput(event: Event) {
	emit("update:modelValue", (event.target as HTMLInputElement).value);
}
</script>

<template>
	<div :class="cn('flex flex-col gap-1.5', props.classNames?.root)">
		<label
			v-if="label"
			:for="id"
			:class="cn('px-1 text-sm font-medium text-foreground', props.classNames?.label)"
		>
			{{ label }}
		</label>

		<div
			:data-state="
				hasError ? 'error' : success ? 'success' : focused ? 'focused' : 'idle'
			"
			:class="
				cn(
					'relative h-11 overflow-hidden rounded-full border transition-colors duration-200',
					'border-border',
					focused && !hasError && 'border-foreground/40 ring-2 ring-ring/40',
					hasError && 'border-destructive ring-2 ring-destructive/25',
					disabled && 'opacity-60',
					shaking && 'beui-input-shake',
					props.classNames?.field,
				)
			"
			@animationend="shaking = false"
		>
			<span
				v-if="slots.leftIcon"
				:class="
					cn(
						'pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center text-muted-foreground [&_svg]:h-4 [&_svg]:w-4',
						props.classNames?.leftIcon,
					)
				"
			>
				<slot name="leftIcon" />
			</span>

			<input
				:id="id"
				:type="type"
				:name="name"
				:autocomplete="autocomplete"
				:placeholder="placeholder"
				:required="required"
				:readonly="readonly"
				:disabled="disabled"
				:value="modelValue ?? ''"
				:aria-invalid="hasError || undefined"
				:aria-describedby="errorMessage ? `${id}-error` : undefined"
				:class="
					cn(
						'peer h-full w-full bg-transparent text-base leading-6 text-foreground caret-foreground outline-none',
						'placeholder:text-muted-foreground/60',
						slots.leftIcon ? 'pl-10' : 'pl-3.5',
						hasRightSlot || success ? 'pr-10' : 'pr-3.5',
						disabled && 'cursor-not-allowed',
						props.classNames?.input,
					)
				"
				@input="onInput"
				@focus="focused = true"
				@blur="focused = false"
			/>

			<svg
				v-if="success"
				viewBox="0 0 24 24"
				fill="none"
				aria-hidden="true"
				:class="
					cn(
						'absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-success',
						props.classNames?.successIcon,
					)
				"
			>
				<path
					class="beui-input-check"
					d="M5 12.5l4.5 4.5L19 7.5"
					pathLength="1"
					stroke="currentColor"
					stroke-width="2.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
			<span
				v-else-if="hasRightSlot"
				:class="
					cn(
						'absolute right-0 top-0 flex h-full items-center text-muted-foreground [&_button]:grid [&_button]:size-11 [&_button]:place-items-center [&_svg]:h-4 [&_svg]:w-4',
						props.classNames?.rightIcon,
					)
				"
			>
				<slot name="rightIcon" />
			</span>
		</div>

		<div :class="reserveErrorLine ? 'min-h-4' : 'contents'">
			<p
				v-if="errorMessage"
				:id="`${id}-error`"
				role="alert"
				:class="
					cn('beui-input-error px-1 text-xs text-destructive', props.classNames?.errorMessage)
				"
			>
				{{ errorMessage }}
			</p>
		</div>
	</div>
</template>
