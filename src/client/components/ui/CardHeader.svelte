<script lang="ts">
  /** be-ui `CardHeader`: title/description block, optional CardAction grid cell. */
  import { getContext, type Snippet } from 'svelte'
  import { CARD_SIZE_KEY, INSET_CLASS, type CardSize } from './card'
  import { cn } from './utils'

  let { class: className = undefined, children }: { class?: string; children?: Snippet } =
    $props()

  const getSize = getContext<() => CardSize>(CARD_SIZE_KEY) ?? (() => 'default' as CardSize)
</script>

<div
  data-slot="card-header"
  class={cn(
    'grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5',
    'has-data-[slot=card-action]:grid-cols-[1fr_auto]',
    INSET_CLASS[getSize()],
    className,
  )}
>
  {@render children?.()}
</div>
