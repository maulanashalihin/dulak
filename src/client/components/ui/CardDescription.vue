<script setup lang="ts">
/** be-ui `CardDescription`. */
import { cn } from "./utils";

const props = defineProps<{ class?: string }>();
</script>

<template>
	<p
		data-slot="card-description"
		:class="cn('text-sm leading-relaxed text-muted-foreground', props.class)"
	>
		<slot />
	</p>
</template>
