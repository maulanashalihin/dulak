<script setup lang="ts">
/**
 * Native Vue port of be-ui `alert.tsx` (static subset).
 *
 * Root shape (`rounded-2xl p-4 text-sm`, flex row `gap-3`, icon slot,
 * content/title) mirrors upstream. Deviations: no enter/exit layout
 * animation (a CSS fade/slide-in in `styles.css` stands in), no PresenceGate
 * focus management, and tinted variants use beUI tokens with a matching
 * border (upstream tints are bare 5%-opacity fills; `success`/`warning`
 * upstream hardcode emerald/amber — banned palettes here).
 * Role: `alert` for warning/destructive, `status` otherwise (upstream).
 */
import { computed, ref } from "vue";
import { cn } from "./utils";

export type AlertVariant = "default" | "info" | "success" | "warning" | "destructive";

const VARIANT_CLASS: Record<AlertVariant, string> = {
	default: "border-border bg-background text-foreground",
	info: "border-border bg-muted text-foreground",
	success: "border-success/30 bg-success/10 text-foreground",
	warning: "border-warning/40 bg-warning/15 text-foreground",
	destructive: "border-destructive/30 bg-destructive/10 text-destructive",
};

const props = withDefaults(
	defineProps<{
		/** Color tone. Default: "default". */
		variant?: AlertVariant;
		/** Optional bold line above the content. */
		title?: string;
		/** Show a dismiss (×) button that hides the alert locally. */
		dismissible?: boolean;
		/** Accessible name for the dismiss button. Default: "Dismiss". */
		dismissLabel?: string;
		class?: string;
	}>(),
	{ variant: "default", dismissible: false, dismissLabel: "Dismiss" },
);

const emit = defineEmits<{ dismiss: [] }>();

const open = ref(true);
const role = computed(() =>
	props.variant === "warning" || props.variant === "destructive"
		? "alert"
		: "status",
);

function dismiss() {
	open.value = false;
	emit("dismiss");
}
</script>

<template>
	<div
		v-if="open"
		:role="role"
		data-slot="alert"
		:data-variant="variant"
		:class="
			cn(
				'beui-alert-in relative w-full rounded-2xl p-4 text-sm transition-colors duration-200',
				VARIANT_CLASS[variant],
				props.class,
			)
		"
	>
		<div class="flex min-w-0 items-start gap-3">
			<span
				aria-hidden="true"
				data-slot="alert-icon"
				class="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
			>
				<slot name="icon">
					<svg
						v-if="variant === 'success'"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="10" />
						<path d="m9 12 2 2 4-4" />
					</svg>
					<svg
						v-else-if="variant === 'warning'"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
						<path d="M12 9v4" />
						<path d="M12 17h.01" />
					</svg>
					<svg
						v-else-if="variant === 'destructive'"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="10" />
						<path d="M12 8v4" />
						<path d="M12 16h.01" />
					</svg>
					<svg
						v-else
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="10" />
						<path d="M12 16v-4" />
						<path d="M12 8h.01" />
					</svg>
				</slot>
			</span>
			<div class="min-w-0 flex-1 space-y-1">
				<div v-if="title" data-slot="alert-title" class="font-medium leading-5 text-pretty">
					{{ title }}
				</div>
				<slot />
			</div>
			<button
				v-if="dismissible"
				type="button"
				:aria-label="dismissLabel"
				class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
				@click="dismiss"
			>
				<svg
					class="size-4"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="M18 6 6 18" />
					<path d="m6 6 12 12" />
				</svg>
			</button>
		</div>
	</div>
</template>
