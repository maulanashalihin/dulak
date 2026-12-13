<script setup lang="ts">
/**
 * Simplified beUI toast stack (presentational; state lives in
 * `use-toast-stack.ts`). Visuals mirror upstream `toast-body.tsx` rows:
 * status chip (`bg-foreground/[0.06]`, status-colored icon), title +
 * description, optional action, close button. Deviations from upstream:
 * independent stacked cards (no morphing island pill, no swipe, no
 * count chip), instant unmount on dismiss (enter animation only via
 * `.beui-toast-in`), no icon/text swap tween.
 *
 * ```ts
 * const { toasts, showToast, dismissToast, pause, resume } =
 *   useToastStack({ defaultDuration: 4200, limit: 5 })
 * // ...
 * showToast({ status: 'success', title: 'Done', description: msg })
 * ```
 * ```vue
 * <ToastStack :toasts="toasts" @dismiss="dismissToast" @pause="pause" @resume="resume" />
 * ```
 */
import { cn } from "./utils";
import type { Toast } from "./use-toast-stack";

const props = defineProps<{
	toasts: Toast[];
	class?: string;
}>();

const emit = defineEmits<{
	dismiss: [id: string];
	pause: [id: string];
	resume: [id: string];
}>();

const STATUS_COLOR: Record<string, string> = {
	neutral: "text-muted-foreground",
	info: "text-primary",
	loading: "text-primary",
	success: "text-success",
	error: "text-destructive",
};
</script>

<template>
	<div
		v-if="props.toasts.length > 0"
		:class="
			cn(
				'pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2',
				props.class,
			)
		"
	>
		<div
			v-for="toast in props.toasts"
			:key="toast.id"
			:role="toast.status === 'error' ? 'alert' : 'status'"
			class="beui-toast-in pointer-events-auto relative overflow-hidden rounded-2xl bg-card text-foreground shadow-[0_8px_24px_-8px_rgb(0_0_0/0.16)] ring-1 ring-border outline-none"
			@mouseenter="emit('pause', toast.id)"
			@mouseleave="emit('resume', toast.id)"
			@focusin="emit('pause', toast.id)"
			@focusout="emit('resume', toast.id)"
		>
			<div
				:class="`flex gap-3 p-3 ${toast.description || toast.action ? 'items-start' : 'items-center'}`"
			>
				<span
					:class="`relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] ${STATUS_COLOR[toast.status ?? 'neutral'] ?? ''} ${(toast.description || toast.action) ? 'mt-0.5' : ''}`"
				>
					<svg
						v-if="(toast.status ?? 'neutral') === 'success'"
						class="h-3.5 w-3.5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M20 6 9 17l-5-5" />
					</svg>
					<svg
						v-else-if="(toast.status ?? 'neutral') === 'error'"
						class="h-3.5 w-3.5"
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
						v-else-if="(toast.status ?? 'neutral') === 'loading'"
						class="h-3.5 w-3.5 animate-spin"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M21 12a9 9 0 1 1-6.219-8.56" />
					</svg>
					<svg
						v-else-if="(toast.status ?? 'neutral') === 'info'"
						class="h-3.5 w-3.5"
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
					<svg
						v-else
						class="h-3.5 w-3.5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
						<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
					</svg>
				</span>
				<div class="relative min-w-0 flex-1">
					<div class="relative flex min-w-0 items-start gap-1.5">
						<span
							class="line-clamp-2 break-words text-sm font-medium leading-5 text-foreground"
						>
							{{ toast.title }}
						</span>
					</div>
					<span
						v-if="toast.description"
						class="mt-0.5 line-clamp-2 block text-xs leading-4 text-muted-foreground"
					>
						{{ toast.description }}
					</span>
					<button
						v-if="toast.action"
						type="button"
						class="mt-2 inline-flex h-7 items-center rounded-full bg-foreground/[0.06] px-3 text-xs font-medium text-foreground transition-colors hover:bg-foreground/[0.1]"
						@click="toast.action.onClick(toast)"
					>
						{{ toast.action.label }}
					</button>
				</div>
				<button
					v-if="toast.dismissible !== false"
					type="button"
					aria-label="Dismiss toast"
					class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
					@click="emit('dismiss', toast.id)"
				>
					<svg
						class="h-3.5 w-3.5"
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
	</div>
</template>
