<script lang="ts">
  import { Link } from '@inertiajs/svelte'
  import Layout from '../components/Layout.svelte'
  import { buttonClasses } from '../components/ui/button'
</script>

<svelte:head><title>Not found</title></svelte:head>

<Layout>
  <div class="flex flex-col items-start gap-4 py-10">
    <p class="m-0 text-6xl font-bold tracking-tight text-foreground">404</p>
    <h1 class="m-0 text-xl font-semibold tracking-tight text-foreground">
      Page not found
    </h1>
    <p class="m-0 text-muted-foreground">
      The page you are looking for does not exist.
    </p>
    <Link href="/dashboard" class={buttonClasses('primary', 'md')}>
      Go to dashboard
    </Link>
  </div>
</Layout>
