<script lang="ts">
  import { Link } from '@inertiajs/svelte'
  import Brand from '../components/Brand.svelte'
  import { buttonClasses } from '../components/ui/button'
  import { session } from '../session'

  const { user, loading } = $derived($session)
</script>

<svelte:head><title>Welcome</title></svelte:head>

<main
  class="flex min-h-screen items-center justify-center bg-[radial-gradient(700px_320px_at_50%_-10%,color-mix(in_oklch,var(--accent)_16%,transparent),transparent_70%)] bg-background p-8"
>
  <div class="text-center max-w-md mx-auto">
    <Brand href="/" class="mb-8 text-xl" />
    <h1 class="mb-2 text-4xl font-bold tracking-tight text-foreground">Dulak</h1>
    <p class="mb-8 text-muted-foreground">
      A Bun + Hono + Inertia + Svelte boilerplate with Cloudflare edge caching.
    </p>

    <div class="flex gap-3 justify-center flex-wrap">
      {#if loading}
        <!-- wait for session -->
      {:else if user}
        <Link href="/dashboard" class={buttonClasses('primary', 'md')}>
          Go to Dashboard
        </Link>
      {:else}
        <Link href="/login" class={buttonClasses('primary', 'md')}>
          Sign in
        </Link>
        <Link href="/register" class={buttonClasses('ghost', 'md')}>
          Create account
        </Link>
      {/if}
    </div>
  </div>
</main>
