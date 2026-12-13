<script lang="ts">
  import type { Snippet } from 'svelte'
  import Brand from './Brand.svelte'
  import Card from './ui/Card.svelte'
  import CardContent from './ui/CardContent.svelte'
  import CardHeader from './ui/CardHeader.svelte'

  let { children }: { children?: Snippet } = $props()
</script>

<main class="flex min-h-screen items-center justify-center bg-background p-6">
  <div class="w-full max-w-[420px]">
    <Card class="rounded-3xl bg-card shadow-xl">
      <CardHeader class="items-center pb-0">
        <Brand href="/" />
      </CardHeader>
      <CardContent>
        {@render children?.()}
      </CardContent>
    </Card>
    <p class="mt-4 text-center text-xs text-muted-foreground">
      Bun · Hono · bun:sqlite · Inertia v3
    </p>
  </div>
</main>
