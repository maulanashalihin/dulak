<script lang="ts">
  /** be-ui `CardFooter`. */
  import { getContext, type Snippet } from 'svelte'
  import { CARD_SIZE_KEY, INSET_CLASS, type CardSize } from './card'
  import { cn } from './utils'

  let { class: className = undefined, children }: { class?: string; children?: Snippet } =
    $props()

  const getSize = getContext<() => CardSize>(CARD_SIZE_KEY) ?? (() => 'default' as CardSize)
</script>

<div
  data-slot="card-footer"
  class={cn('flex items-center gap-2', INSET_CLASS[getSize()], className)}
>
  {@render children?.()}
</div>
