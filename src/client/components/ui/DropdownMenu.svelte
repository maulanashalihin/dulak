<script lang="ts">
  /**
   * Native Svelte port (simplified) of be-ui `dropdown-menu.tsx`.
   *
   * Kept from upstream: panel surface classes (`ui/menu.ts`
   * MENU_PANEL_CLASS, from `menu-panel.tsx`), dismiss on outside press and
   * Escape, `role="menu"` panel.
   *
   * Simplified vs upstream (documented): no portal/fixed positioning or
   * collision flipping (absolute in a relative wrapper), no keyboard
   * row navigation / typeahead / submenus, no focus restoration on close,
   * and rows use `hover:bg-muted` instead of the gliding highlight.
   * The trigger is a snippet receiving `{ open, toggle, close }`; menu
   * content (default snippet) receives `{ close }`.
   *
   * Usage:
   * ```svelte
   * <DropdownMenu align="start" side="top">
   *   {#snippet trigger({ open, toggle })}
   *     <button type="button" aria-haspopup="menu" aria-expanded={open} onclick={toggle}>…</button>
   *   {/snippet}
   *   {#snippet children({ close })}
   *     <Link class={MENU_ITEM_CLASS} href="/profile" onclick={close}>Profile</Link>
   *   {/snippet}
   * </DropdownMenu>
   * ```
   */
  import { onMount, type Snippet } from 'svelte'
  import { MENU_PANEL_CLASS } from './menu'
  import { cn } from './utils'

  let {
    align = 'start',
    side = 'bottom',
    class: className = undefined,
    trigger = undefined,
    children = undefined,
  }: {
    /** Horizontal alignment of the panel. Default: "start". */
    align?: 'start' | 'end'
    /** Opens below (`bottom`, default) or above (`top`) the trigger. */
    side?: 'bottom' | 'top'
    /** Extra classes merged onto the panel. */
    class?: string
    trigger?: Snippet<
      [{ open: boolean; toggle: () => void; close: () => void }]
    >
    children?: Snippet<[{ close: () => void }]>
  } = $props()

  let open = $state(false)
  let rootEl = $state<HTMLElement | null>(null)

  function toggle() {
    open = !open
  }

  function close() {
    open = false
  }

  onMount(() => {
    const onOutsideDown = (event: MouseEvent) => {
      if (open && rootEl && !rootEl.contains(event.target as Node)) close()
    }
    const onKeydown = (event: KeyboardEvent) => {
      if (open && event.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onOutsideDown)
    document.addEventListener('keydown', onKeydown)
    return () => {
      document.removeEventListener('mousedown', onOutsideDown)
      document.removeEventListener('keydown', onKeydown)
    }
  })
</script>

<div bind:this={rootEl} class="relative">
  {@render trigger?.({ open, toggle, close })}
  {#if open}
    <div
      role="menu"
      class={cn(
        MENU_PANEL_CLASS,
        side === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5',
        align === 'end' ? 'right-0' : 'left-0',
        className,
      )}
    >
      {@render children?.({ close })}
    </div>
  {/if}
</div>
