<script lang="ts">
  /** be-ui `CardDescription`. */
  import type { Snippet } from 'svelte'
  import { cn } from './utils'

  let { class: className = undefined, children }: { class?: string; children?: Snippet } =
    $props()
</script>

<p
  data-slot="card-description"
  class={cn('text-sm leading-relaxed text-muted-foreground', className)}
>
  {@render children?.()}
</p>
