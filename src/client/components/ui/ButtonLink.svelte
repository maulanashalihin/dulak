<script lang="ts">
  /**
   * Native Svelte port of be-ui `components/motion/button/base.tsx`
   * (`ButtonLink`). Same press behaviour as `Button.svelte`; renders a
   * plain `<a>`. Note: plain anchor = full page load. Inside Inertia
   * pages that navigate with `<Link>`, style the Link with
   * `buttonClasses(...)` from `./button` instead (see stock Admin/Home).
   */
  import type { Snippet } from 'svelte'
  import type { HTMLAnchorAttributes } from 'svelte/elements'
  import { buttonClasses, type ButtonSize, type ButtonVariant } from './button'
  import { useReducedMotion } from './use-reduced-motion.svelte'

  interface ButtonLinkProps extends Omit<HTMLAnchorAttributes, 'children' | 'class'> {
    variant?: ButtonVariant
    size?: ButtonSize
    /** Scale while pressed. Default 0.97. */
    pressScale?: number
    class?: string
    children?: Snippet
  }

  let {
    href,
    variant = 'primary',
    size = 'md',
    pressScale = 0.97,
    class: className = undefined,
    children,
    ...rest
  }: ButtonLinkProps = $props()

  const reduce = useReducedMotion()

  function onPointerDown(event: PointerEvent) {
    if (!reduce()) {
      ;(event.currentTarget as HTMLElement).style.transform = `scale(${pressScale})`
    }
  }

  function release(event: Event) {
    ;(event.currentTarget as HTMLElement).style.transform = ''
  }
</script>

<a
  {...rest}
  {href}
  class={buttonClasses(variant, size, false, className)}
  onpointerdown={onPointerDown}
  onpointerup={release}
  onpointerleave={release}
  onpointercancel={release}
>
  {@render children?.()}
</a>
