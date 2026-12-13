<script lang="ts">
  import { usePage } from '@inertiajs/svelte'
  import Layout from '../components/Layout.svelte'
  import Card from '../components/ui/Card.svelte'
  import CardContent from '../components/ui/CardContent.svelte'
  import CardHeader from '../components/ui/CardHeader.svelte'
  import CardTitle from '../components/ui/CardTitle.svelte'
  import type { DashboardStats } from '../../shared/types'

  let { stats }: { stats: DashboardStats } = $props()

  const page = usePage()
  const user = $derived(page.props.auth.user)

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }
</script>

<svelte:head><title>Dashboard</title></svelte:head>

{#if user}
  <Layout>
    <h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Dashboard</h1>
    <p class="mb-3 text-muted-foreground">
      You are signed in as <strong>{user.email}</strong> — this page is
      server-rendered, database-backed, and hydrated by Inertia v3.
    </p>

    <section
      class="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4 my-6"
    >
      <Card size="compact">
        <CardContent>
          <span class="block text-xl font-bold text-foreground">{stats.userCount}</span>
          <span class="block text-muted-foreground">Total users</span>
        </CardContent>
      </Card>
      <Card size="compact">
        <CardContent>
          <span class="block text-xl font-bold capitalize text-foreground">{user.role}</span>
          <span class="block text-muted-foreground">Role</span>
        </CardContent>
      </Card>
      <Card size="compact">
        <CardContent>
          <span class="block text-xl font-bold text-foreground">{formatDate(user.createdAt)}</span>
          <span class="block text-muted-foreground">Member since</span>
        </CardContent>
      </Card>
    </section>

    <Card>
      <CardHeader>
        <CardTitle as="h2">Recent users</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th
                  class="whitespace-nowrap border-b border-border bg-background px-3 py-2.5 text-left text-xs uppercase tracking-wider text-muted-foreground"
                >
                  Name
                </th>
                <th
                  class="whitespace-nowrap border-b border-border bg-background px-3 py-2.5 text-left text-xs uppercase tracking-wider text-muted-foreground"
                >
                  Email
                </th>
                <th
                  class="whitespace-nowrap border-b border-border bg-background px-3 py-2.5 text-left text-xs uppercase tracking-wider text-muted-foreground"
                >
                  Joined
                </th>
              </tr>
            </thead>
            <tbody class="[&>tr:last-child>td]:border-b-0">
              {#each stats.recentUsers as u (u.id)}
                <tr class="transition-colors hover:bg-muted">
                  <td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
                    {u.name}
                  </td>
                  <td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
                    {u.email}
                  </td>
                  <td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
                    {formatDate(u.createdAt)}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </Layout>
{/if}
