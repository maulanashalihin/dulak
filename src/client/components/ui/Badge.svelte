<script lang="ts">
  /**
   * Native Svelte port of be-ui `animated-badge.tsx` (static subset).
   *
   * Root, size and neutral/info/danger/loading classes are verbatim upstream.
   * Deviations (documented): the icon/text roll animation and layout
   * projection need `motion`; here the badge is static (the loading pulse is
   * kept as a CSS opacity breathe in `styles.css`). Upstream `success` /
   * `warning` hardcode emerald/amber scales — this template bans hardcoded
   * palettes, so they map to beUI tokens instead (`success`, `warning` tint
   * with `text-foreground` for contrast).
   */
  import type { Snippet } from 'svelte'
  import { cn } from './utils'

  export type BadgeStatus =
    | 'neutral'
    | 'info'
    | 'success'
    | 'warning'
    | 'danger'
    | 'loading'
  export type BadgeSize = 'sm' | 'md'

  const STATUS_CLASS: Record<BadgeStatus, string> = {
    neutral: 'border-border bg-card text-muted-foreground',
    info: 'border-primary/30 bg-muted text-primary',
    success: 'border-success/30 bg-success/10 text-success',
    warning: 'border-warning/40 bg-warning/15 text-foreground',
    danger: 'border-destructive/30 bg-destructive/10 text-destructive',
    loading: 'border-primary/30 bg-muted text-primary',
  }

  const SIZE_CLASS: Record<BadgeSize, string> = {
    sm: 'h-6 gap-1.5 px-2 text-[11px]',
    md: 'h-8 gap-2 px-3 text-xs',
  }

  const ICON_CLASS: Record<BadgeSize, string> = {
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
  }

  let {
    status = 'neutral',
    size = 'md',
    showIcon = true,
    pulse = undefined,
    class: className = undefined,
    icon = undefined,
    children,
  }: {
    /** Color tone. Default: "neutral". */
    status?: BadgeStatus
    /** Badge height, padding and text size. Default: "md". */
    size?: BadgeSize
    /** Show the status icon before the label. Default: true. */
    showIcon?: boolean
    /** Breathe the background. Default: true while status is "loading". */
    pulse?: boolean
    class?: string
    icon?: Snippet
    children?: Snippet
  } = $props()

  const isPulsing = $derived(pulse ?? status === 'loading')
</script>

<span
  class={cn(
    'relative inline-flex shrink-0 items-center overflow-hidden whitespace-nowrap rounded-full border font-medium tabular-nums',
    'transition-colors duration-300',
    STATUS_CLASS[status],
    SIZE_CLASS[size],
    className,
  )}
>
  {#if isPulsing}
    <span
      aria-hidden="true"
      class="beui-badge-pulse absolute inset-0 rounded-full bg-current"
    ></span>
  {/if}
  {#if showIcon}
    <span
      class="relative z-10 inline-grid shrink-0 place-items-center overflow-hidden"
    >
      <span class="inline-flex items-center justify-center">
        {#if icon}
          {@render icon()}
        {:else if status === 'info'}
          <svg
            class={ICON_CLASS[size]}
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
        {:else if status === 'success'}
          <svg
            class={ICON_CLASS[size]}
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
        {:else if status === 'warning'}
          <svg
            class={ICON_CLASS[size]}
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
        {:else if status === 'danger'}
          <svg
            class={ICON_CLASS[size]}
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
        {:else if status === 'loading'}
          <svg
            class={[ICON_CLASS[size], 'animate-spin']}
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
        {:else}
          <svg
            class={ICON_CLASS[size]}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
          </svg>
        {/if}
      </span>
    </span>
  {/if}
  <span class="relative z-10 inline-flex">
    <span class="inline-block">{@render children?.()}</span>
  </span>
</span>
