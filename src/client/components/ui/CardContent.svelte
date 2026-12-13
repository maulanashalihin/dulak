<script lang="ts">
  /** be-ui `CardContent`. */
  import { getContext, type Snippet } from 'svelte'
  import { CARD_SIZE_KEY, INSET_CLASS, type CardSize } from './card'
  import { cn } from './utils'

  let { class: className = undefined, children }: { class?: string; children?: Snippet } =
    $props()

  const getSize = getContext<() => CardSize>(CARD_SIZE_KEY) ?? (() => 'default' as CardSize)
</script>

<div
  data-slot="card-content"
  class={cn('text-sm', INSET_CLASS[getSize()], className)}
>
  {@render children?.()}
</div>
