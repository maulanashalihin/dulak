<script setup lang="ts">
/** be-ui `CardTitle`. `as` picks the heading level (default div). */
import { cn } from "./utils";

const props = withDefaults(
	defineProps<{
		as?: "div" | "h2" | "h3" | "h4";
		class?: string;
	}>(),
	{ as: "div" },
);
</script>

<template>
	<component
		:is="as"
		data-slot="card-title"
		:class="cn('text-base leading-snug font-medium text-foreground', props.class)"
	>
		<slot />
	</component>
</template>
