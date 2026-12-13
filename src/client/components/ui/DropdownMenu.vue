<script setup lang="ts">
/**
 * Native Vue port (simplified) of be-ui `dropdown-menu.tsx`.
 *
 * Kept from upstream: panel surface classes (`ui/menu.ts`
 * MENU_PANEL_CLASS, from `menu-panel.tsx`), dismiss on outside press and
 * Escape, `role="menu"` panel.
 *
 * Simplified vs upstream (documented): no portal/fixed positioning or
 * collision flipping (absolute in a relative wrapper), no keyboard
 * row navigation / typeahead / submenus, no focus restoration on close,
 * and rows use `hover:bg-muted` instead of the gliding highlight.
 * The trigger is a scoped slot (`open`, `toggle`, `close`); menu content
 * receives `close` so item clicks can dismiss.
 *
 * Usage:
 * ```vue
 * <DropdownMenu align="start" side="top">
 *   <template #trigger="{ open, toggle }">
 *     <button type="button" :aria-expanded="open" aria-haspopup="menu" @click="toggle">…</button>
 *   </template>
 *   <template #default="{ close }">
 *     <Link :class="MENU_ITEM_CLASS" href="/profile" @click="close">Profile</Link>
 *   </template>
 * </DropdownMenu>
 * ```
 */
import { onBeforeUnmount, ref, watch } from "vue";
import { MENU_PANEL_CLASS } from "./menu";
import { cn } from "./utils";

const props = withDefaults(
	defineProps<{
		/** Horizontal alignment of the panel. Default: "start". */
		align?: "start" | "end";
		/** Opens below (`bottom`, default) or above (`top`) the trigger. */
		side?: "bottom" | "top";
		/** Extra classes merged onto the panel. */
		class?: string;
	}>(),
	{ align: "start", side: "bottom" },
);

const open = ref(false);
const rootRef = ref<HTMLElement | null>(null);

function toggle() {
	open.value = !open.value;
}

function close() {
	open.value = false;
}

function onOutsideDown(event: MouseEvent) {
	if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
		close();
	}
}

function onKeydown(event: KeyboardEvent) {
	if (event.key === "Escape") close();
}

watch(open, (isOpen) => {
	if (isOpen) {
		document.addEventListener("mousedown", onOutsideDown);
		document.addEventListener("keydown", onKeydown);
	} else {
		document.removeEventListener("mousedown", onOutsideDown);
		document.removeEventListener("keydown", onKeydown);
	}
});

onBeforeUnmount(() => {
	document.removeEventListener("mousedown", onOutsideDown);
	document.removeEventListener("keydown", onKeydown);
});
</script>

<template>
	<div ref="rootRef" class="relative">
		<slot name="trigger" :open="open" :toggle="toggle" :close="close" />
		<div
			v-if="open"
			role="menu"
			:class="
				cn(
					MENU_PANEL_CLASS,
					side === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5',
					align === 'end' ? 'right-0' : 'left-0',
					props.class,
				)
			"
		>
			<slot :close="close" />
		</div>
	</div>
</template>
