<script lang="ts">
  import { Link, usePage } from '@inertiajs/svelte'
  import Layout from '../components/Layout.svelte'
  import Badge from '../components/ui/Badge.svelte'
  import Card from '../components/ui/Card.svelte'
  import CardContent from '../components/ui/CardContent.svelte'
  import CardHeader from '../components/ui/CardHeader.svelte'
  import CardTitle from '../components/ui/CardTitle.svelte'
  import { buttonClasses } from '../components/ui/button'
  import type { Paginated, User } from '../../shared/types'

  let { users }: { users: Paginated<User> } = $props()

  const page = usePage()
  const user = $derived(page.props.auth.user)

  const { currentPage, lastPage } = $derived(users.meta)

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  function pageUrl(p: number): string {
    return `/admin?page=${p}`
  }
</script>

<svelte:head><title>Admin</title></svelte:head>

{#if user && user.role === 'admin'}
  <Layout>
    <h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Admin</h1>
    <p class="mb-3 text-muted-foreground">
      {users.meta.total} user{users.meta.total === 1 ? '' : 's'} total — page
      {currentPage} of {lastPage}.
    </p>

    <Card>
      <CardHeader>
        <CardTitle as="h2">Users</CardTitle>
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
                  Role
                </th>
                <th
                  class="whitespace-nowrap border-b border-border bg-background px-3 py-2.5 text-left text-xs uppercase tracking-wider text-muted-foreground"
                >
                  Joined
                </th>
              </tr>
            </thead>
            <tbody class="[&>tr:last-child>td]:border-b-0">
              {#each users.data as u (u.id)}
                <tr class="transition-colors hover:bg-muted">
                  <td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
                    {u.name}
                  </td>
                  <td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
                    {u.email}
                  </td>
                  <td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
                    <Badge
                      status={u.role === 'admin' ? 'warning' : 'neutral'}
                      size="sm"
                      showIcon={false}
                      class="capitalize"
                    >
                      {u.role}
                    </Badge>
                  </td>
                  <td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
                    {formatDate(u.createdAt)}
                  </td>
                </tr>
              {/each}
              {#if users.data.length === 0}
                <tr>
                  <td colspan={4} class="p-6 text-center text-muted-foreground">
                    No users yet.
                  </td>
                </tr>
              {/if}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <nav class="flex items-center justify-between gap-4 mt-4" aria-label="Pagination">
      {#if currentPage > 1}
        <Link href={pageUrl(currentPage - 1)} class={buttonClasses('ghost', 'md')}>
          Previous
        </Link>
      {:else}
        <span
          class={buttonClasses('ghost', 'md', false, 'pointer-events-none opacity-35')}
          aria-disabled="true"
        >
          Previous
        </span>
      {/if}
      <span class="text-sm text-muted-foreground">
        Page {currentPage} of {lastPage}
      </span>
      {#if currentPage < lastPage}
        <Link href={pageUrl(currentPage + 1)} class={buttonClasses('ghost', 'md')}>
          Next
        </Link>
      {:else}
        <span
          class={buttonClasses('ghost', 'md', false, 'pointer-events-none opacity-35')}
          aria-disabled="true"
        >
          Next
        </span>
      {/if}
    </nav>
  </Layout>
{/if}
