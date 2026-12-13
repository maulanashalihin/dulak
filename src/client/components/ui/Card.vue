<script setup lang="ts">
/**
 * Native Vue port of be-ui `card.tsx` (`Card` root).
 * Classes verbatim upstream; `interactive` press-scale (motion spring) is
 * not ported — plain cards in this template are not press targets.
 * `selected` keeps upstream's visual ring treatment.
 */
import { computed, provide } from "vue";
import {
	CARD_SIZE_KEY,
	ROOT_SIZE_CLASS,
	VARIANT_CLASS,
	type CardSize,
	type CardVariant,
} from "./card";
import { cn } from "./utils";

const props = withDefaults(
	defineProps<{
		/** Surface style. Default: "outlined". */
		variant?: CardVariant;
		/** Spacing for every part. Default: "default". */
		size?: CardSize;
		/** Marks the card as chosen (visual only). */
		selected?: boolean;
		class?: string;
	}>(),
	{ variant: "outlined", size: "default", selected: false },
);

provide(CARD_SIZE_KEY, computed(() => props.size));
</script>

<template>
	<div
		data-slot="card"
		:data-selected="selected || undefined"
		:class="
			cn(
				'relative flex flex-col rounded-2xl border text-card-foreground',
				'transition-[border-color,box-shadow,background-color] duration-200',
				VARIANT_CLASS[variant],
				ROOT_SIZE_CLASS[size],
				selected && 'border-primary shadow-[0_0_0_1px_var(--primary)] hover:border-primary',
				props.class,
			)
		"
	>
		<slot />
	</div>
</template>
