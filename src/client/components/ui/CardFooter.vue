<script setup lang="ts">
/** be-ui `CardFooter`. */
import { computed, inject, type ComputedRef } from "vue";
import { CARD_SIZE_KEY, INSET_CLASS, type CardSize } from "./card";
import { cn } from "./utils";

const props = defineProps<{ class?: string }>();
const size = inject<ComputedRef<CardSize>>(CARD_SIZE_KEY, computed(() => "default" as CardSize));
</script>

<template>
	<div
		data-slot="card-footer"
		:class="cn('flex items-center gap-2', INSET_CLASS[size], props.class)"
	>
		<slot />
	</div>
</template>
