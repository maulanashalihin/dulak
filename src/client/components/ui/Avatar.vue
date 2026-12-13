<script setup lang="ts">
/**
 * Avatar primitive (image or initials fallback), sized to match the
 * avatar treatments in be-ui app-shell usage (e.g. dulak-beui's sidebar
 * footer: `size-9 rounded-full bg-primary text-primary-foreground`).
 * No motion behaviour upstream to port here (avatar-group fan-out is a
 * separate component and out of scope for this template).
 */
import { computed } from "vue";
import { cn } from "./utils";

export type AvatarSize = "sm" | "md" | "lg";

const SIZE_CLASS: Record<AvatarSize, string> = {
	sm: "h-6 w-6 text-[10px]",
	md: "h-8 w-8 text-xs",
	lg: "h-11 w-11 text-sm",
};

const props = withDefaults(
	defineProps<{
		/** Image URL; falls back to initials when absent. */
		src?: string;
		/** Person name, used for the initials fallback. */
		name?: string;
		/** Default: "md". */
		size?: AvatarSize;
		/** Image alt text. Default: "" (decorative when labelled by adjacent text). */
		alt?: string;
		class?: string;
	}>(),
	{ size: "md", alt: "" },
);

const initials = computed(() => {
	const name = props.name ?? "";
	return (
		name
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((s) => s[0]?.toUpperCase() ?? "")
			.join("") || "?"
	);
});
</script>

<template>
	<span
		:class="
			cn(
				'grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary font-medium text-primary-foreground',
				SIZE_CLASS[size],
				props.class,
			)
		"
	>
		<img
			v-if="src"
			:src="src"
			:alt="alt"
			class="h-full w-full rounded-full object-cover"
		/>
		<span v-else aria-hidden="true">{{ initials }}</span>
	</span>
</template>
