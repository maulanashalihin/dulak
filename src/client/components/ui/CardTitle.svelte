<script lang="ts">
  /** be-ui `CardTitle`. `as` picks the heading level (default div). */
  import type { Snippet } from 'svelte'
  import { cn } from './utils'

  let {
    as = 'div',
    class: className = undefined,
    children,
  }: {
    as?: 'div' | 'h2' | 'h3' | 'h4'
    class?: string
    children?: Snippet
  } = $props()
</script>

<svelte:element
  this={as}
  data-slot="card-title"
  class={cn('text-base leading-snug font-medium text-foreground', className)}
>
  {@render children?.()}
</svelte:element>
