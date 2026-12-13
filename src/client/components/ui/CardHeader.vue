<script setup lang="ts">
/** be-ui `CardHeader`: title/description block, optional CardAction grid cell. */
import { computed, inject, type ComputedRef } from "vue";
import { CARD_SIZE_KEY, INSET_CLASS, type CardSize } from "./card";
import { cn } from "./utils";

const props = defineProps<{ class?: string }>();
const size = inject<ComputedRef<CardSize>>(CARD_SIZE_KEY, computed(() => "default" as CardSize));
</script>

<template>
	<div
		data-slot="card-header"
		:class="
			cn(
				'grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5',
				'has-data-[slot=card-action]:grid-cols-[1fr_auto]',
				INSET_CLASS[size],
				props.class,
			)
		"
	>
		<slot />
	</div>
</template>
