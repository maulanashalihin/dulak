<script setup lang="ts">
/**
 * beUI-backed field: label + animated `ui/Input` + inline validation error.
 * Mirrors dulak-beui's `Field.tsx`. Extra attrs/listeners (e.g. `@change`)
 * fall through to the wrapper and receive bubbled events from the input.
 */
import Input from "./ui/Input.vue";
import type { InputClassNames } from "./ui/Input.vue";

withDefaults(
	defineProps<{
		id: string;
		label: string;
		/** Field text (`v-model`). */
		modelValue?: string;
		/** Error: truthy triggers shake + red border; a string also shows. */
		error?: string | boolean;
		/** Small helper text under the field. */
		hint?: string;
		/** Reserve an empty error line (shift-free validation). Default: false —
		 *  leaving it on inflates every field gap by a blank 16px line. */
		reserveErrorLine?: boolean;
		success?: boolean;
		disabled?: boolean;
		type?: string;
		name?: string;
		autocomplete?: string;
		placeholder?: string;
		required?: boolean;
		readonly?: boolean;
		classNames?: InputClassNames;
	}>(),
	{ success: false, disabled: false, reserveErrorLine: false },
);

const emit = defineEmits<{ "update:modelValue": [value: string] }>();
</script>

<template>
	<div class="mb-4">
		<Input
			:id="id"
			:label="label"
			:model-value="modelValue"
			:error="error"
			:success="success"
			:disabled="disabled"
			:type="type"
			:name="name"
			:autocomplete="autocomplete"
			:placeholder="placeholder"
			:required="required"
			:readonly="readonly"
			:class-names="classNames"
			:reserve-error-line="reserveErrorLine"
			@update:model-value="emit('update:modelValue', $event)"
		>
			<template v-if="$slots.leftIcon" #leftIcon><slot name="leftIcon" /></template>
			<template v-if="$slots.rightIcon" #rightIcon><slot name="rightIcon" /></template>
		</Input>
		<p v-if="hint" class="mt-1 px-1 text-xs text-muted-foreground">{{ hint }}</p>
	</div>
</template>
