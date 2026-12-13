<script lang="ts">
  /**
   * Avatar primitive (image or initials fallback), sized to match the
   * avatar treatments in be-ui app-shell usage (e.g. dulak-beui's sidebar
   * footer: `size-9 rounded-full bg-primary text-primary-foreground`).
   * No motion behaviour upstream to port here (avatar-group fan-out is a
   * separate component and out of scope for this template).
   */
  import { cn } from './utils'

  export type AvatarSize = 'sm' | 'md' | 'lg'

  const SIZE_CLASS: Record<AvatarSize, string> = {
    sm: 'h-6 w-6 text-[10px]',
    md: 'h-8 w-8 text-xs',
    lg: 'h-11 w-11 text-sm',
  }

  let {
    src = undefined,
    name = undefined,
    size = 'md',
    alt = '',
    class: className = undefined,
  }: {
    /** Image URL; falls back to initials when absent. */
    src?: string
    /** Person name, used for the initials fallback. */
    name?: string
    /** Default: "md". */
    size?: AvatarSize
    /** Image alt text. Default: "" (decorative when labelled by adjacent text). */
    alt?: string
    class?: string
  } = $props()

  const initials = $derived(
    (name ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('') || '?',
  )
</script>

<span
  class={cn(
    'grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary font-medium text-primary-foreground',
    SIZE_CLASS[size],
    className,
  )}
>
  {#if src}
    <img {src} {alt} class="h-full w-full rounded-full object-cover" />
  {:else}
    <span aria-hidden="true">{initials}</span>
  {/if}
</span>
