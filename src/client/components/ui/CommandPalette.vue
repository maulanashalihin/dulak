<script setup lang="ts">
/**
 * Native Vue port (simplified) of be-ui `command-palette.tsx`.
 *
 * Kept from upstream: backdrop/panel/input/footer classes verbatim,
 * grouped rows (`h-9`, active tint `bg-foreground/[0.06]`), group labels,
 * `↑↓ ↵ Esc` hints footer, `⌘K`/`Ctrl+K` shortcut toggle, Escape/outside
 * dismiss, body scroll lock while open, autofocus + reset on open.
 *
 * Simplified vs upstream (documented): no row virtualization (this
 * template's palettes are handfuls of items), no recents, no highlight
 * layout tween (active tint switches instantly), no full focus trap
 * (rows are `tabindex="-1"` and the backdrop is too, so Tab stays in the
 * input — the only tabbable element), substring filtering instead of
 * scored search. For large item lists, port the virtualizer deliberately.
 *
 * Usage:
 * ```vue
 * <CommandPalette v-model="paletteOpen" :items="paletteItems" />
 * ```
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import { cn } from "./utils";

export type CommandItemIcon = "dashboard" | "profile" | "admin" | "logout";

export type CommandItem = {
	id: string;
	label: string;
	group?: string;
	icon?: CommandItemIcon;
	hint?: string;
	badge?: string;
	onSelect: () => void;
};

const KEY =
	"inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-border px-1 font-sans text-[11px] text-muted-foreground";

const props = withDefaults(
	defineProps<{
		/** Open state (`v-model`). */
		modelValue: boolean;
		items: CommandItem[];
		/** Toggle key with ⌘/Ctrl. Default: "k". */
		shortcut?: string;
		placeholder?: string;
		emptyMessage?: string;
		/** Extra classes merged onto the panel. */
		class?: string;
	}>(),
	{ shortcut: "k", placeholder: "Search…", emptyMessage: "No results found." },
);

const emit = defineEmits<{ "update:modelValue": [value: boolean] }>();

const uid = useId();
const query = ref("");
const activeId = ref<string | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);

const filtered = computed(() => {
	const q = query.value.trim().toLowerCase();
	if (!q) return props.items;
	return props.items.filter((item) =>
		`${item.label} ${item.group ?? ""}`.toLowerCase().includes(q),
	);
});

const grouped = computed(() => {
	const groups = new Map<string, CommandItem[]>();
	for (const item of filtered.value) {
		const group = item.group ?? "";
		const list = groups.get(group) ?? [];
		list.push(item);
		groups.set(group, list);
	}
	return [...groups.entries()].map(([group, items]) => ({ group, items }));
});

const hasIcons = computed(() => props.items.some((i) => i.icon));

watch(filtered, (list) => {
	if (!list.some((i) => i.id === activeId.value)) {
		activeId.value = list[0]?.id ?? null;
	}
});

function setOpen(value: boolean) {
	emit("update:modelValue", value);
}

function close() {
	setOpen(false);
}

function select(item: CommandItem) {
	close();
	item.onSelect();
}

function move(delta: number) {
	const ids = filtered.value.map((i) => i.id);
	if (ids.length === 0) return;
	const idx = ids.indexOf(activeId.value ?? "");
	const next =
		idx === -1
			? 0
			: (idx + delta + ids.length) % ids.length;
	const nextId = ids[next];
	if (nextId) activeId.value = nextId;
}

function onPanelKeydown(event: KeyboardEvent) {
	if (event.key === "ArrowDown") {
		event.preventDefault();
		move(1);
	} else if (event.key === "ArrowUp") {
		event.preventDefault();
		move(-1);
	} else if (event.key === "Enter") {
		const item = filtered.value.find((i) => i.id === activeId.value);
		if (item) {
			event.preventDefault();
			select(item);
		}
	} else if (event.key === "Escape") {
		event.preventDefault();
		close();
	}
}

function onShortcut(event: KeyboardEvent) {
	if (
		(event.metaKey || event.ctrlKey) &&
		event.key.toLowerCase() === props.shortcut.toLowerCase()
	) {
		event.preventDefault();
		setOpen(!props.modelValue);
	}
}

// Body scroll lock while open (single instance; restore previous value).
let prevOverflow: string | null = null;
function lockScroll() {
	if (prevOverflow !== null) return;
	prevOverflow = document.documentElement.style.overflow;
	document.documentElement.style.overflow = "hidden";
}
function unlockScroll() {
	if (prevOverflow === null) return;
	document.documentElement.style.overflow = prevOverflow;
	prevOverflow = null;
}

watch(
	() => props.modelValue,
	async (open) => {
		if (!open) {
			unlockScroll();
			return;
		}
		query.value = "";
		activeId.value = filtered.value[0]?.id ?? null;
		lockScroll();
		await nextTick();
		inputRef.value?.focus();
	},
);

onMounted(() => {
	window.addEventListener("keydown", onShortcut);
});
onBeforeUnmount(() => {
	window.removeEventListener("keydown", onShortcut);
	unlockScroll();
});
</script>

<template>
	<template v-if="modelValue">
		<button
			type="button"
			tabindex="-1"
			aria-label="Close command palette"
			class="pointer-events-auto fixed inset-0 z-[100] bg-black/25 dark:bg-black/50"
			@click="close"
		></button>
		<div
			class="pointer-events-none fixed inset-x-4 top-[18vh] bottom-4 z-[100] flex items-start justify-center"
		>
			<div
				tabindex="-1"
				role="dialog"
				aria-modal="true"
				aria-label="Command palette"
				:class="
					cn(
						'beui-palette-in pointer-events-auto flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-[0_16px_48px_-12px_rgb(0_0_0/0.25)] outline-none',
						props.class,
					)
				"
				@keydown="onPanelKeydown"
			>
				<div class="flex items-center gap-3 border-b border-border px-4">
					<svg
						class="size-4 shrink-0 text-muted-foreground"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<circle cx="11" cy="11" r="7" />
						<path d="m21 21-4.3-4.3" />
					</svg>
					<input
						ref="inputRef"
						:value="query"
						:placeholder="placeholder"
						role="combobox"
						aria-expanded="true"
						:aria-controls="`${uid}-list`"
						:aria-activedescendant="activeId ? `${uid}-opt-${activeId}` : undefined"
						aria-autocomplete="list"
						class="h-12 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
						@input="query = ($event.target as HTMLInputElement).value"
					/>
				</div>

				<div
					:id="`${uid}-list`"
					role="listbox"
					aria-label="Commands"
					class="max-h-[min(22rem,55vh)] overflow-y-auto overscroll-contain px-2 py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
				>
					<div
						v-if="filtered.length === 0"
						class="flex flex-col items-center justify-center gap-3 py-10 text-sm text-muted-foreground"
					>
						<span
							class="flex size-10 items-center justify-center rounded-full border border-border"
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
								<circle cx="11" cy="11" r="7" />
								<path d="m21 21-4.3-4.3" />
							</svg>
						</span>
						{{ emptyMessage }}
					</div>
					<div
						v-for="section in grouped"
						:key="section.group || '__none'"
						class="pb-2 last:pb-0"
					>
						<div
							v-if="section.group"
							class="px-3 pt-1.5 pb-1 text-xs font-medium text-muted-foreground"
						>
							{{ section.group }}
						</div>
						<button
							v-for="item in section.items"
							:id="`${uid}-opt-${item.id}`"
							:key="item.id"
							type="button"
							tabindex="-1"
							role="option"
							:aria-selected="item.id === activeId"
							:class="
								cn(
									'relative isolate flex h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors duration-150',
									item.id === activeId
										? 'text-foreground'
										: 'text-muted-foreground',
								)
							"
							@mouseenter="activeId = item.id"
							@click="select(item)"
						>
							<span
								v-if="item.id === activeId"
								aria-hidden="true"
								class="absolute inset-0 z-0 rounded-lg bg-foreground/[0.06]"
							></span>
							<svg
								v-if="item.icon === 'dashboard'"
								class="relative z-10 size-4 shrink-0"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<rect x="3" y="3" width="7" height="9" rx="1" />
								<rect x="14" y="3" width="7" height="5" rx="1" />
								<rect x="14" y="12" width="7" height="9" rx="1" />
								<rect x="3" y="16" width="7" height="5" rx="1" />
							</svg>
							<svg
								v-else-if="item.icon === 'profile'"
								class="relative z-10 size-4 shrink-0"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
								<circle cx="12" cy="7" r="4" />
							</svg>
							<svg
								v-else-if="item.icon === 'admin'"
								class="relative z-10 size-4 shrink-0"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z" />
								<path d="m9 12 2 2 4-4" />
							</svg>
							<svg
								v-else-if="item.icon === 'logout'"
								class="relative z-10 size-4 shrink-0"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
								<polyline points="16 17 11 12 16 7" />
								<line x1="21" x2="9" y1="12" y2="12" />
							</svg>
							<span
								v-else-if="hasIcons"
								class="relative z-10 size-4 shrink-0"
								aria-hidden="true"
							></span>
							<span class="relative z-10 flex-1 truncate">{{ item.label }}</span>
							<span v-if="item.badge" class="relative z-10 shrink-0">
								{{ item.badge }}
							</span>
							<kbd v-if="item.hint" :class="cn(KEY, 'relative z-10 shrink-0 bg-background')">
								{{ item.hint }}
							</kbd>
						</button>
					</div>
				</div>

				<div
					class="flex h-10 shrink-0 items-center gap-4 border-t border-border px-4 text-xs text-muted-foreground"
				>
					<span aria-hidden="true" class="inline-flex items-center gap-1.5">
						<kbd :class="KEY">↑</kbd>
						<kbd :class="KEY">↓</kbd>
						Navigate
					</span>
					<span aria-hidden="true" class="inline-flex items-center gap-1.5">
						<kbd :class="KEY">↵</kbd>
						Select
					</span>
					<span class="ml-auto inline-flex items-center gap-1.5" aria-hidden="true">
						<kbd :class="KEY">Esc</kbd>
						Dismiss
					</span>
				</div>
			</div>
		</div>
	</template>
</template>
