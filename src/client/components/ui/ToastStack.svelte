<script lang="ts">
  /**
   * Simplified beUI toast stack (presentational; state lives in
   * `use-toast-stack.svelte.ts`). Visuals mirror upstream `toast-body.tsx`
   * rows: status chip (`bg-foreground/[0.06]`, status-colored icon), title +
   * description, optional action, close button. Deviations from upstream:
   * independent stacked cards (no morphing island pill, no swipe, no
   * count chip), instant unmount on dismiss (enter animation only via
   * `.beui-toast-in`), no icon/text swap tween.
   *
   * ```ts
   * const { toasts, showToast, dismissToast, pause, resume } =
   *   useToastStack({ defaultDuration: 4200, limit: 5 })
   * showToast({ status: 'success', title: 'Done', description: msg })
   * ```
   * ```svelte
   * <ToastStack {toasts} ondismiss={dismissToast} onpause={pause} onresume={resume} />
   * ```
   */
  import { cn } from './utils'
  import type { Toast } from './toast-types'

  const STATUS_COLOR: Record<string, string> = {
    neutral: 'text-muted-foreground',
    info: 'text-primary',
    loading: 'text-primary',
    success: 'text-success',
    error: 'text-destructive',
  }

  let {
    toasts,
    ondismiss = undefined,
    onpause = undefined,
    onresume = undefined,
    class: className = undefined,
  }: {
    toasts: Toast[]
    ondismiss?: (id: string) => void
    onpause?: (id: string) => void
    onresume?: (id: string) => void
    class?: string
  } = $props()
</script>

{#if toasts.length > 0}
  <div
    class={cn(
      'pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2',
      className,
    )}
  >
    {#each toasts as toast (toast.id)}
      <div
        role={toast.status === 'error' ? 'alert' : 'status'}
        class="beui-toast-in pointer-events-auto relative overflow-hidden rounded-2xl bg-card text-foreground shadow-[0_8px_24px_-8px_rgb(0_0_0/0.16)] ring-1 ring-border outline-none"
        onmouseenter={() => onpause?.(toast.id)}
        onmouseleave={() => onresume?.(toast.id)}
        onfocusin={() => onpause?.(toast.id)}
        onfocusout={() => onresume?.(toast.id)}
      >
        <div
          class={`flex gap-3 p-3 ${toast.description || toast.action ? 'items-start' : 'items-center'}`}
        >
          <span
            class={`relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] ${STATUS_COLOR[toast.status ?? 'neutral'] ?? ''} ${toast.description || toast.action ? 'mt-0.5' : ''}`}
          >
            {#if (toast.status ?? 'neutral') === 'success'}
              <svg
                class="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            {:else if (toast.status ?? 'neutral') === 'error'}
              <svg
                class="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
              </svg>
            {:else if (toast.status ?? 'neutral') === 'loading'}
              <svg
                class="h-3.5 w-3.5 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
            {:else if (toast.status ?? 'neutral') === 'info'}
              <svg
                class="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
            {:else}
              <svg
                class="h-3.5 w-3.5"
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
            {/if}
          </span>
          <div class="relative min-w-0 flex-1">
            <div class="relative flex min-w-0 items-start gap-1.5">
              <span
                class="line-clamp-2 break-words text-sm font-medium leading-5 text-foreground"
              >
                {toast.title}
              </span>
            </div>
            {#if toast.description}
              <span
                class="mt-0.5 line-clamp-2 block text-xs leading-4 text-muted-foreground"
              >
                {toast.description}
              </span>
            {/if}
            {#if toast.action}
              <button
                type="button"
                class="mt-2 inline-flex h-7 items-center rounded-full bg-foreground/[0.06] px-3 text-xs font-medium text-foreground transition-colors hover:bg-foreground/[0.1]"
                onclick={() => toast.action?.onClick(toast)}
              >
                {toast.action.label}
              </button>
            {/if}
          </div>
          {#if toast.dismissible !== false}
            <button
              type="button"
              aria-label="Dismiss toast"
              class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
              onclick={() => ondismiss?.(toast.id)}
            >
              <svg
                class="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          {/if}
        </div>
      </div>
    {/each}
  </div>
{/if}
