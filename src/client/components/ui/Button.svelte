<script lang="ts">
  /**
   * Native Svelte port of be-ui `components/motion/button/base.tsx` (`Button`).
   *
   * Parity with upstream, and where the port differs:
   * - Variant/size classes are verbatim from be-ui (`button.ts`).
   * - Upstream press feedback is `motion/react` `whileTap` + `SPRING_PRESS`
   *   (stiffness 500, damping 30). There is no spring engine here, so the
   *   press is a CSS `transform` transition (120ms, beUI `--ease-out` token)
   *   driven by pointer state — same scale, similar feel, no extra dependency.
   *   The scale is applied via CSSOM (`el.style.transform`), not a `style`
   *   attribute: the app CSP blocks SSR'd style attributes (browser-verified
   *   in the Vue port), while CSSOM assignment is allowed. Transition lives
   *   in the global `.beui-button` class in `styles.css` for the same reason.
   * - Upstream ripple uses `AnimatePresence` enter/exit; here it is a CSS
   *   animation removed on `animationend` (800ms, matching upstream duration).
   *   The `.beui-ripple` keyframes live in `styles.css` because Dulak's Bun
   *   Svelte plugin compiles `css: "external"` and discards component CSS.
   * - `useReducedMotion` → shared `useReducedMotion()` runes composable;
   *   when set, both press scale and ripple are disabled (upstream behaviour).
   * - Upstream `sound` prop is omitted: this template has no sound engine.
   *
   * Extra props (onclick, aria-*, …) spread onto the root `<button>`
   * (Svelte 5 rest props); explicit handlers/classes below win via cn().
   */
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { buttonClasses, type ButtonSize, type ButtonVariant } from './button'
  import { useReducedMotion } from './use-reduced-motion.svelte'

  interface ButtonProps extends Omit<HTMLButtonAttributes, 'children' | 'type' | 'class'> {
    /** Visual style: filled, card, ghost or outline. Default: "primary" */
    variant?: ButtonVariant
    /** Height and padding; "icon" is a square icon-only button. Default: "md" */
    size?: ButtonSize
    /** Scale while pressed. Default 0.97. */
    pressScale?: number
    /** Spawn a ripple from the press point. Off by default. */
    ripple?: boolean
    type?: 'button' | 'submit' | 'reset'
    class?: string
    children?: Snippet
  }

  let {
    variant = 'primary',
    size = 'md',
    pressScale = 0.97,
    ripple = false,
    type = 'button',
    disabled = false,
    class: className = undefined,
    children,
    ...rest
  }: ButtonProps = $props()

  type Ripple = { id: number; x: number; y: number; size: number }

  const reduce = useReducedMotion()
  let ripples = $state<Ripple[]>([])
  let nextId = 0

  function onPointerDown(event: PointerEvent) {
    if (disabled) return
    const el = event.currentTarget as HTMLElement
    if (!reduce()) el.style.transform = `scale(${pressScale})`
    if (ripple && !reduce()) {
      const rect = el.getBoundingClientRect()
      const size = Math.max(rect.width, rect.height) * 2
      ripples = [
        ...ripples,
        {
          id: nextId++,
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
          size,
        },
      ]
    }
  }

  function release(event: Event) {
    ;(event.currentTarget as HTMLElement).style.transform = ''
  }

  function removeRipple(id: number) {
    ripples = ripples.filter((r) => r.id !== id)
  }
</script>

<button
  {...rest}
  {type}
  {disabled}
  class={buttonClasses(variant, size, ripple, className)}
  onpointerdown={onPointerDown}
  onpointerup={release}
  onpointerleave={release}
  onpointercancel={release}
>
  {#if ripple && !reduce()}
    <span
      class="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      {#each ripples as r (r.id)}
        <span
          class="beui-ripple absolute rounded-full bg-current"
          style:left={`${r.x}px`}
          style:top={`${r.y}px`}
          style:width={`${r.size}px`}
          style:height={`${r.size}px`}
          onanimationend={() => removeRipple(r.id)}
        ></span>
      {/each}
    </span>
  {/if}
  {@render children?.()}
</button>
