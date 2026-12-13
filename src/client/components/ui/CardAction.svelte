<script lang="ts">
  /** be-ui `CardAction`: sits beside the title inside CardHeader. */
  import type { Snippet } from 'svelte'
  import { cn } from './utils'

  let { class: className = undefined, children }: { class?: string; children?: Snippet } =
    $props()
</script>

<div
  data-slot="card-action"
  class={cn(
    'col-start-2 row-span-2 row-start-1 flex items-center self-start justify-self-end',
    className,
  )}
>
  {@render children?.()}
</div>
