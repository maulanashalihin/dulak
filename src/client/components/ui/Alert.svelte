<script lang="ts">
  /**
   * Native Svelte port of be-ui `alert.tsx` (static subset).
   *
   * Root shape (`rounded-2xl p-4 text-sm`, flex row `gap-3`, icon slot,
   * content/title) mirrors upstream. Deviations: no enter/exit layout
   * animation (a CSS fade/slide-in in `styles.css` stands in), no PresenceGate
   * focus management, and tinted variants use beUI tokens with a matching
   * border (upstream tints are bare 5%-opacity fills; `success`/`warning`
   * upstream hardcode emerald/amber — banned palettes here).
   * Role: `alert` for warning/destructive, `status` otherwise (upstream).
   */
  import type { Snippet } from 'svelte'
  import { cn } from './utils'

  export type AlertVariant = 'default' | 'info' | 'success' | 'warning' | 'destructive'

  const VARIANT_CLASS: Record<AlertVariant, string> = {
    default: 'border-border bg-background text-foreground',
    info: 'border-border bg-muted text-foreground',
    success: 'border-success/30 bg-success/10 text-foreground',
    warning: 'border-warning/40 bg-warning/15 text-foreground',
    destructive: 'border-destructive/30 bg-destructive/10 text-destructive',
  }

  let {
    variant = 'default',
    title = undefined,
    dismissible = false,
    dismissLabel = 'Dismiss',
    class: className = undefined,
    icon = undefined,
    children,
    ondismiss = undefined,
  }: {
    /** Color tone. Default: "default". */
    variant?: AlertVariant
    /** Optional bold line above the content. */
    title?: string
    /** Show a dismiss (×) button that hides the alert locally. */
    dismissible?: boolean
    /** Accessible name for the dismiss button. Default: "Dismiss". */
    dismissLabel?: string
    class?: string
    icon?: Snippet
    children?: Snippet
    ondismiss?: () => void
  } = $props()

  let open = $state(true)
  const role = $derived(
    variant === 'warning' || variant === 'destructive' ? 'alert' : 'status',
  )

  function dismiss() {
    open = false
    ondismiss?.()
  }
</script>

{#if open}
  <div
    {role}
    data-slot="alert"
    data-variant={variant}
    class={cn(
      'beui-alert-in relative w-full rounded-2xl p-4 text-sm transition-colors duration-200',
      VARIANT_CLASS[variant],
      className,
    )}
  >
    <div class="flex min-w-0 items-start gap-3">
      <span
        aria-hidden="true"
        data-slot="alert-icon"
        class="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
      >
        {#if icon}
          {@render icon()}
        {:else if variant === 'success'}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        {:else if variant === 'warning'}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
          </svg>
        {:else if variant === 'destructive'}
          <svg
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
        {:else}
          <svg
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
        {/if}
      </span>
      <div class="min-w-0 flex-1 space-y-1">
        {#if title}
          <div data-slot="alert-title" class="font-medium leading-5 text-pretty">
            {title}
          </div>
        {/if}
        {@render children?.()}
      </div>
      {#if dismissible}
        <button
          type="button"
          aria-label={dismissLabel}
          class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          onclick={dismiss}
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
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      {/if}
    </div>
  </div>
{/if}
