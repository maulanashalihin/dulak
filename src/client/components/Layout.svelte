<script lang="ts">
  /**
   * App shell, composed after dulak-beui's AnimatedSidebar layout with native
   * Svelte primitives from `components/ui/`:
   * - Desktop sidebar collapses to an icon rail (16rem ↔ 4.25rem, width
   *   transition on the drawer easing token; upstream springs the width via
   *   motion — CSS transition here, documented deviation). No persistence:
   *   upstream `defaultOpen=true` resets on reload, and so does this.
   * - Toggle affordances, all wired to `toggleSidebar` (mobile-aware like
   *   upstream): header trigger (PanelLeft), edge rail strip, ⌘B/Ctrl+B.
   * - Active nav pill is static `bg-muted` (upstream glides a shared-layout
   *   pill via motion; same resting visual).
   * - Mobile is a drawer sheet (18rem) with backdrop; selecting a route
   *   closes it. Slide uses the CSS `translate` property (Tailwind v4
   *   translate utilities) on the drawer easing — see `.beui-sidebar`.
   * - Search opens a `CommandPalette` (⌘K); server flash messages become
   *   toasts in the simplified `ToastStack` (see skill), and the header
   *   bell fires the same demo info toast as dulak-beui.
   */
  import { Link, router, usePage } from '@inertiajs/svelte'
  import { onMount, type Snippet } from 'svelte'
  import type { Role, SharedPageProps } from '../../shared/types'
  import Brand from './Brand.svelte'
  import Avatar from './ui/Avatar.svelte'
  import Button from './ui/Button.svelte'
  import ButtonLink from './ui/ButtonLink.svelte'
  import Card from './ui/Card.svelte'
  import CardContent from './ui/CardContent.svelte'
  import CommandPalette, { type CommandItem } from './ui/CommandPalette.svelte'
  import DropdownMenu from './ui/DropdownMenu.svelte'
  import ThemeToggle from './ui/ThemeToggle.svelte'
  import ToastStack from './ui/ToastStack.svelte'
  import { useToastStack } from './ui/use-toast-stack.svelte'
  import { MENU_ITEM_CLASS } from './ui/menu'

  let { children }: { children?: Snippet } = $props()

  const page = usePage<SharedPageProps>()
  const user = $derived(page.props.auth.user)
  const flash = $derived(page.flash)

  const {
    toasts: toastList,
    showToast,
    dismissToast,
    pause: pauseToast,
    resume: resumeToast,
  } = useToastStack({ defaultDuration: 4200, limit: 5 })
  let flashed = $state('')

  // Server flash → toast stack (once per flash payload), mirroring dulak-beui.
  $effect(() => {
    const f = flash
    const key = `${f?.success ?? ''}|${f?.error ?? ''}`
    if (!key || key === '|' || flashed === key) return
    flashed = key
    if (f?.success) {
      showToast({ status: 'success', title: 'Done', description: String(f.success) })
    }
    if (f?.error) {
      showToast({
        status: 'error',
        title: 'Something went wrong',
        description: String(f.error),
      })
    }
  })

  function notify() {
    showToast({
      status: 'info',
      title: 'No new notifications',
      description: "You're all caught up.",
    })
  }
  const url = $derived(page.url)

  type NavIcon = 'dashboard' | 'profile' | 'admin'

  type NavItem = {
    href: string
    label: string
    icon: NavIcon
    roles?: Role[]
    match: (path: string) => boolean
  }

  const NAV_ITEMS: NavItem[] = [
    {
      href: '/dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      match: (p) => p === '/dashboard' || p.startsWith('/dashboard'),
    },
    {
      href: '/profile',
      label: 'Profile',
      icon: 'profile',
      match: (p) => p === '/profile' || p.startsWith('/profile'),
    },
    {
      href: '/admin',
      label: 'Admin',
      icon: 'admin',
      roles: ['admin'],
      match: (p) => p === '/admin' || p.startsWith('/admin'),
    },
  ]

  type Theme = 'light' | 'dark'

  function getInitialTheme(): Theme {
    if (typeof document !== 'undefined') {
      const attr = document.documentElement.getAttribute('data-theme')
      if (attr === 'light' || attr === 'dark') return attr
    }
    if (
      typeof matchMedia !== 'undefined' &&
      matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark'
    }
    return 'light'
  }

  let theme = $state<Theme>('light')
  let sidebarOpen = $state(false)
  let collapsed = $state(false)
  let paletteOpen = $state(false)
  let backdropVisible = $state(false)
  let isMobile = $state(false)
  let skipApply = $state(true)

  // Sync state from <html data-theme> before paint.
  $effect(() => {
    theme = getInitialTheme()
  })

  // Persist + apply theme whenever the toggle changes it. Skipped on
  // initial mount (DOM already correct from inline head script).
  $effect(() => {
    if (skipApply) {
      skipApply = false
      return
    }
    const el = document.documentElement
    el.setAttribute('data-theme', theme)
    el.classList.toggle('dark', theme === 'dark')
    el.style.backgroundColor = theme === 'dark' ? '#151515' : '#fdfdfd'
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* ignore (private mode / SSR) */
    }
  })

  // Keep the backdrop mounted while the drawer slides out, fading it in
  // step with the panel (360ms slide; backdrop slightly ahead at 320ms).
  $effect(() => {
    if (sidebarOpen) {
      backdropVisible = true
      return
    }
    const t = setTimeout(() => {
      backdropVisible = false
    }, 320)
    return () => clearTimeout(t)
  })

  // Close the mobile drawer on route change.
  $effect(() => {
    url // track url
    sidebarOpen = false
  })

  const currentPath = $derived(url?.split('?')[0] ?? '')
  const items = $derived(
    NAV_ITEMS.filter(
      (i) => !i.roles || (user && i.roles.includes(user.role)),
    ),
  )
  const activeLabel = $derived(
    items.find((i) => i.match(currentPath))?.label,
  )
  const isCollapsed = $derived(collapsed && !isMobile)

  function toggleSidebar() {
    if (isMobile) {
      sidebarOpen = !sidebarOpen
    } else {
      collapsed = !collapsed
    }
  }

  function handleLogout() {
    router.post('/logout')
  }

  const paletteItems = $derived.by<CommandItem[]>(() => [
    ...items.map((item) => ({
      id: item.href,
      label: `Go to ${item.label}`,
      group: 'Navigation',
      icon: item.icon,
      onSelect: () => router.visit(item.href),
    })),
    ...(user
      ? [
          {
            id: 'logout',
            label: 'Log out',
            group: 'Actions',
            icon: 'logout' as const,
            onSelect: handleLogout,
          },
        ]
      : []),
  ])

  onMount(() => {
    const mq = matchMedia('(max-width: 767px)')
    isMobile = mq.matches
    const onMobileChange = (event: MediaQueryListEvent) => {
      isMobile = event.matches
    }
    mq.addEventListener('change', onMobileChange)

    // Upstream provider shortcut: ⌘B / Ctrl+B toggles (mobile-aware).
    const onShortcut = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'b' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        toggleSidebar()
      }
    }
    window.addEventListener('keydown', onShortcut)

    return () => {
      mq.removeEventListener('change', onMobileChange)
      window.removeEventListener('keydown', onShortcut)
    }
  })
</script>

<div class="flex min-h-screen w-full bg-background text-foreground">
  <!-- Mobile backdrop -->
  {#if backdropVisible}
    <button
      type="button"
      tabindex="-1"
      aria-label="Close sidebar"
      class="fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ease-out animate-[fade-in_120ms_ease] md:hidden"
      class:opacity-100={sidebarOpen}
      class:opacity-0={!sidebarOpen}
      class:pointer-events-none={!sidebarOpen}
      onclick={() => (sidebarOpen = false)}
    ></button>
  {/if}

  <!-- Sidebar -->
  <aside
    aria-label="Primary"
    data-slot="sidebar"
    data-collapsible="icon"
    data-variant="sidebar"
    data-side="left"
    data-state={isCollapsed ? 'collapsed' : 'expanded'}
    class="beui-sidebar group/sidebar fixed inset-y-0 left-0 z-50 flex w-[18rem] max-w-[88vw] flex-col border-r border-border bg-background will-change-[width,transform] md:sticky md:top-0 md:h-screen md:max-w-none {collapsed
      ? 'md:w-[4.25rem]'
      : 'md:w-64'} {sidebarOpen
      ? 'translate-x-0'
      : 'max-md:-translate-x-full'}"
  >
    <div class="flex h-full w-full min-w-0 flex-col overflow-hidden">
      <div class="flex shrink-0 flex-col gap-2 p-3 pb-2">
        <div class="flex min-h-11 items-center gap-3 overflow-hidden px-2">
          <Brand href={user ? '/dashboard' : '/'} />
          <Button
            variant="ghost"
            size="icon"
            class="ml-auto text-muted-foreground hover:bg-muted md:hidden"
            aria-label="Close sidebar"
            onclick={() => (sidebarOpen = false)}
          >
            <svg
              class="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </Button>
        </div>
      </div>

      <nav
        class="flex min-h-0 flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto overscroll-contain px-2 py-2"
      >
        <div class="flex w-full min-w-0 flex-col px-1 py-1.5">
          <div
            aria-hidden={isCollapsed || undefined}
            class="mb-1 h-7 overflow-hidden px-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground transition-opacity group-data-[state=collapsed]/sidebar:opacity-0"
          >
            Menu
          </div>
          <ul class="m-0 flex w-full min-w-0 list-none flex-col gap-0.5 p-0">
            {#each items as item (item.href)}
              {@const active = item.match(currentPath)}
              <li>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  aria-label={isCollapsed ? item.label : undefined}
                  title={isCollapsed ? item.label : undefined}
                  class={`relative flex min-h-9 w-full min-w-0 items-center gap-2.5 overflow-hidden rounded-full px-3 text-left text-sm font-medium outline-none transition-colors group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-0 hover:no-underline${active ? ' bg-muted text-foreground' : ' text-muted-foreground hover:bg-muted/60 hover:text-foreground'}`}
                >
                  <span class="relative z-10 grid size-5 shrink-0 place-items-center">
                    {#if item.icon === 'dashboard'}
                      <svg
                        class="size-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="7" height="9" rx="1" />
                        <rect x="14" y="3" width="7" height="5" rx="1" />
                        <rect x="14" y="12" width="7" height="9" rx="1" />
                        <rect x="3" y="16" width="7" height="5" rx="1" />
                      </svg>
                    {:else if item.icon === 'profile'}
                      <svg
                        class="size-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    {:else}
                      <svg
                        class="size-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                    {/if}
                  </span>
                  <span
                    aria-hidden={isCollapsed || undefined}
                    class="relative z-10 min-w-0 flex-1 truncate transition-opacity duration-200 group-data-[state=collapsed]/sidebar:pointer-events-none group-data-[state=collapsed]/sidebar:opacity-0"
                  >
                    {item.label}
                  </span>
                </Link>
              </li>
            {/each}
          </ul>
        </div>
      </nav>

      <div
        class="flex shrink-0 flex-col gap-3 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        {#if user}
          <DropdownMenu side="top" align="start" class="w-60">
            {#snippet trigger({ open, toggle })}
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={open}
                class="flex min-h-11 w-full items-center gap-3 overflow-hidden rounded-full p-1 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                onclick={toggle}
              >
                <Avatar
                  src={user.avatarUrl ?? undefined}
                  name={user.name}
                  class="h-9 w-9 text-xs"
                />
                <span
                  class="min-w-0 flex-1 group-data-[state=collapsed]/sidebar:hidden"
                >
                  <span class="block truncate text-sm font-medium text-foreground">
                    {user.name}
                  </span>
                  <span class="block truncate text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </span>
                <svg
                  class="size-4 shrink-0 text-muted-foreground group-data-[state=collapsed]/sidebar:hidden"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            {/snippet}
            {#snippet children({ close })}
              <div class="px-3 py-1.5">
                <span class="block truncate text-sm font-semibold">{user.name}</span>
                <span
                  class="block truncate text-xs font-normal text-muted-foreground"
                >
                  {user.email}
                </span>
              </div>
              <hr class="-mx-2 my-1 h-px border-0 bg-border" />
              <Link
                class={`${MENU_ITEM_CLASS} hover:bg-muted`}
                href="/dashboard"
                onclick={() => close()}
              >
                <svg
                  class="size-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="9" rx="1" />
                  <rect x="14" y="3" width="7" height="5" rx="1" />
                  <rect x="14" y="12" width="7" height="9" rx="1" />
                  <rect x="3" y="16" width="7" height="5" rx="1" />
                </svg>
                Dashboard
              </Link>
              <Link
                class={`${MENU_ITEM_CLASS} hover:bg-muted`}
                href="/profile"
                onclick={() => close()}
              >
                <svg
                  class="size-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                Profile
              </Link>
              {#if user.role === 'admin'}
                <Link
                  class={`${MENU_ITEM_CLASS} hover:bg-muted`}
                  href="/admin"
                  onclick={() => close()}
                >
                  <svg
                    class="size-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                  Admin console
                </Link>
              {/if}
              <hr class="-mx-2 my-1 h-px border-0 bg-border" />
              <button
                type="button"
                class={`${MENU_ITEM_CLASS} text-destructive hover:bg-destructive/10`}
                onclick={() => {
                  close()
                  handleLogout()
                }}
              >
                <svg
                  class="size-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 11 12 16 7" />
                  <line x1="21" x2="9" y1="12" y2="12" />
                </svg>
                Log out
              </button>
            {/snippet}
          </DropdownMenu>
        {:else}
          <Card
            variant="muted"
            size="compact"
            class="group-data-[state=collapsed]/sidebar:hidden"
          >
            <CardContent>
              <p class="m-0 text-sm font-medium">Dulak</p>
              <p class="mt-0.5 text-xs text-muted-foreground">
                Bun · Hono · bun:sqlite · Inertia v3
              </p>
            </CardContent>
          </Card>
        {/if}
      </div>
    </div>

    <!-- Edge rail: click toggles the icon rail -->
    <button
      type="button"
      data-side="left"
      tabindex="-1"
      aria-label="Toggle sidebar"
      title="Toggle sidebar"
      class="absolute inset-y-0 left-full z-20 hidden w-4 -translate-x-1/2 outline-none after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-transparent after:transition-colors hover:after:bg-border md:block"
      onclick={toggleSidebar}
    ></button>
  </aside>

  <!-- Inset column -->
  <div class="flex min-w-0 flex-1 flex-col">
    <header
      class="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl"
    >
      <Button
        variant="ghost"
        size="icon"
        class="text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Toggle sidebar"
        aria-expanded={isMobile ? sidebarOpen : !collapsed}
        onclick={toggleSidebar}
      >
        <svg
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <path d="M9 3v18" />
        </svg>
      </Button>
      <div class="h-5 w-px bg-border" aria-hidden="true"></div>
      <p class="truncate text-sm font-medium text-foreground">
        {activeLabel ?? 'Dulak'}
      </p>

      <div class="ml-auto flex shrink-0 items-center gap-2">
        <button
          type="button"
          aria-label="Search"
          class="press inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm text-muted-foreground outline-none transition-colors hover:border-border-strong hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          onclick={() => (paletteOpen = true)}
        >
          <svg
            class="size-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <span class="hidden sm:inline">Search…</span>
          <kbd
            class="hidden rounded border border-border bg-card px-1.5 py-0.5 font-mono text-xs text-foreground sm:inline"
          >
            ⌘K
          </kbd>
        </button>

        <Button
          variant="secondary"
          size="icon"
          class="rounded-full"
          aria-label="Notifications"
          onclick={notify}
        >
          <svg
            class="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
        </Button>

        <ThemeToggle
          bind:modelValue={theme}
          variant="circle"
          start="top-right"
          class="rounded-full border border-border bg-card p-2 text-foreground transition-colors hover:bg-muted"
          iconClass="size-4"
        />

        {#if !user}
          <div class="flex items-center gap-2">
            <ButtonLink variant="ghost" size="sm" href="/login">Log in</ButtonLink>
            <ButtonLink variant="primary" size="sm" href="/register">
              Register
            </ButtonLink>
          </div>
        {/if}
      </div>
    </header>

    <div class="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 sm:py-7">
      {@render children?.()}
    </div>

    <footer
      class="mt-auto flex items-center justify-between gap-3 border-t border-border px-4 py-3.5 text-xs text-muted-foreground sm:px-6"
    >
      <span>Dulak boilerplate</span>
      <span>Bun · Hono · bun:sqlite · Inertia v3</span>
    </footer>
  </div>

  <ToastStack
    toasts={toastList}
    ondismiss={dismissToast}
    onpause={pauseToast}
    onresume={resumeToast}
  />

  <CommandPalette bind:open={paletteOpen} items={paletteItems} />
</div>
