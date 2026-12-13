<script lang="ts">
  /**
   * Native Svelte port (simplified) of be-ui `command-palette.tsx`.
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
   * ```svelte
   * <CommandPalette bind:open={paletteOpen} items={paletteItems} />
   * ```
   */
  import { onMount, tick, untrack } from 'svelte'
  import { cn } from './utils'

  export type CommandItemIcon = 'dashboard' | 'profile' | 'admin' | 'logout'

  export type CommandItem = {
    id: string
    label: string
    group?: string
    icon?: CommandItemIcon
    hint?: string
    badge?: string
    onSelect: () => void
  }

  const KEY =
    'inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-border px-1 font-sans text-[11px] text-muted-foreground'

  let {
    open = $bindable(false),
    items,
    shortcut = 'k',
    placeholder = 'Search…',
    emptyMessage = 'No results found.',
    class: className = undefined,
  }: {
    /** Open state (`bind:open`). */
    open?: boolean
    items: CommandItem[]
    /** Toggle key with ⌘/Ctrl. Default: "k". */
    shortcut?: string
    placeholder?: string
    emptyMessage?: string
    /** Extra classes merged onto the panel. */
    class?: string
  } = $props()

  // Only rendered while open (client-side), so a random suffix is safe:
  // nothing referencing it exists in SSR output.
  const uid = `cp-${Math.random().toString(36).slice(2, 9)}`

  let query = $state('')
  let activeId = $state<string | null>(null)
  let inputEl = $state<HTMLInputElement | null>(null)

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) =>
      `${item.label} ${item.group ?? ''}`.toLowerCase().includes(q),
    )
  })

  const grouped = $derived.by(() => {
    const groups = new Map<string, CommandItem[]>()
    for (const item of filtered) {
      const group = item.group ?? ''
      const list = groups.get(group) ?? []
      list.push(item)
      groups.set(group, list)
    }
    return [...groups.entries()].map(([group, groupItems]) => ({
      group,
      items: groupItems,
    }))
  })

  const hasIcons = $derived(items.some((i) => i.icon))

  // Keep the active row inside the filtered set.
  $effect(() => {
    if (!filtered.some((i) => i.id === activeId)) {
      activeId = filtered[0]?.id ?? null
    }
  })

  // Reset + focus + scroll-lock while open. `untrack` keeps the effect
  // from re-running when the reset itself writes `query`/`activeId`.
  $effect(() => {
    if (!open) return
    untrack(() => {
      query = ''
      activeId = filtered[0]?.id ?? null
    })
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    void tick().then(() => inputEl?.focus())
    return () => {
      document.documentElement.style.overflow = prevOverflow
    }
  })

  function close() {
    open = false
  }

  function select(item: CommandItem) {
    close()
    item.onSelect()
  }

  function move(delta: number) {
    const ids = filtered.map((i) => i.id)
    if (ids.length === 0) return
    const idx = ids.indexOf(activeId ?? '')
    const next = idx === -1 ? 0 : (idx + delta + ids.length) % ids.length
    const nextId = ids[next]
    if (nextId) activeId = nextId
  }

  function onPanelKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    } else if (event.key === 'Enter') {
      const item = filtered.find((i) => i.id === activeId)
      if (item) {
        event.preventDefault()
        select(item)
      }
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close()
    }
  }

  onMount(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === shortcut.toLowerCase()
      ) {
        event.preventDefault()
        open = !open
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  })
</script>

{#if open}
  <button
    type="button"
    tabindex="-1"
    aria-label="Close command palette"
    class="pointer-events-auto fixed inset-0 z-[100] bg-black/25 dark:bg-black/50"
    onclick={close}
  ></button>
  <div
    class="pointer-events-none fixed inset-x-4 top-[18vh] bottom-4 z-[100] flex items-start justify-center"
  >
    <div
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      class={cn(
        'beui-palette-in pointer-events-auto flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-[0_16px_48px_-12px_rgb(0_0_0/0.25)] outline-none',
        className,
      )}
      onkeydown={onPanelKeydown}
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
          bind:this={inputEl}
          bind:value={query}
          {placeholder}
          role="combobox"
          aria-expanded="true"
          aria-controls={`${uid}-list`}
          aria-activedescendant={activeId ? `${uid}-opt-${activeId}` : undefined}
          aria-autocomplete="list"
          class="h-12 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
        />
      </div>

      <div
        id={`${uid}-list`}
        role="listbox"
        aria-label="Commands"
        class="max-h-[min(22rem,55vh)] overflow-y-auto overscroll-contain px-2 py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {#if filtered.length === 0}
          <div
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
            {emptyMessage}
          </div>
        {:else}
          {#each grouped as section (section.group || '__none')}
            <div class="pb-2 last:pb-0">
              {#if section.group}
                <div
                  class="px-3 pt-1.5 pb-1 text-xs font-medium text-muted-foreground"
                >
                  {section.group}
                </div>
              {/if}
              {#each section.items as item (item.id)}
                <button
                  id={`${uid}-opt-${item.id}`}
                  type="button"
                  tabindex="-1"
                  role="option"
                  aria-selected={item.id === activeId}
                  class={cn(
                    'relative isolate flex h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors duration-150',
                    item.id === activeId ? 'text-foreground' : 'text-muted-foreground',
                  )}
                  onmouseenter={() => (activeId = item.id)}
                  onclick={() => select(item)}
                >
                  {#if item.id === activeId}
                    <span
                      aria-hidden="true"
                      class="absolute inset-0 z-0 rounded-lg bg-foreground/[0.06]"
                    ></span>
                  {/if}
                  {#if item.icon === 'dashboard'}
                    <svg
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
                  {:else if item.icon === 'profile'}
                    <svg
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
                  {:else if item.icon === 'admin'}
                    <svg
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
                  {:else if item.icon === 'logout'}
                    <svg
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
                  {:else if hasIcons}
                    <span class="relative z-10 size-4 shrink-0" aria-hidden="true"></span>
                  {/if}
                  <span class="relative z-10 flex-1 truncate">{item.label}</span>
                  {#if item.badge}
                    <span class="relative z-10 shrink-0">{item.badge}</span>
                  {/if}
                  {#if item.hint}
                    <kbd class={cn(KEY, 'relative z-10 shrink-0 bg-background')}>
                      {item.hint}
                    </kbd>
                  {/if}
                </button>
              {/each}
            </div>
          {/each}
        {/if}
      </div>

      <div
        class="flex h-10 shrink-0 items-center gap-4 border-t border-border px-4 text-xs text-muted-foreground"
      >
        <span aria-hidden="true" class="inline-flex items-center gap-1.5">
          <kbd class={KEY}>↑</kbd>
          <kbd class={KEY}>↓</kbd>
          Navigate
        </span>
        <span aria-hidden="true" class="inline-flex items-center gap-1.5">
          <kbd class={KEY}>↵</kbd>
          Select
        </span>
        <span class="ml-auto inline-flex items-center gap-1.5" aria-hidden="true">
          <kbd class={KEY}>Esc</kbd>
          Dismiss
        </span>
      </div>
    </div>
  </div>
{/if}
