<script module lang="ts">
  export type InputClassNames = {
    root?: string
    label?: string
    field?: string
    input?: string
    leftIcon?: string
    rightIcon?: string
    successIcon?: string
    errorMessage?: string
  }
</script>

<script lang="ts">
  /**
   * Native Svelte port of be-ui `components/motion/input.tsx` (`Input`).
   *
   * Classes and behaviour mirror upstream: pill field (`h-11 rounded-full`),
   * focused ring (`border-foreground/40 ring-2 ring-ring/40`), error ring +
   * shake, success check draw, reserved error line, left/right icon snippets.
   *
   * Port differences (no `motion/react` here):
   * - Shake, check-draw and error entrance are CSS animations in
   *   `styles.css` (`.beui-input-shake`, `.beui-input-check`,
   *   `.beui-input-error`) — Dulak's Bun Svelte plugin compiles with
   *   `css: "external"` and discards component CSS, so no `<style>` reliance.
   * - `useReducedMotion` → shared `useReducedMotion()` runes composable.
   * - Value is `bind:value` (`$bindable`).
   * - Success icon uses `text-success` (upstream `text-(--color-success)`).
   * - Without an explicit `id`, one is generated client-only in `onMount`
   *   (SSR-safe: label/input linkage appears after mount, no hydration diff).
   *   `Field` always passes an explicit `id`.
   */
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { cn } from './utils'
  import { useReducedMotion } from './use-reduced-motion.svelte'

  let {
    label = undefined,
    value = $bindable(''),
    error = undefined,
    reserveErrorLine = false,
    success = false,
    disabled = false,
    id: idProp = undefined,
    type = undefined,
    name = undefined,
    autocomplete = undefined,
    placeholder = undefined,
    required = undefined,
    readonly = undefined,
    classNames = undefined,
    leftIcon = undefined,
    rightIcon = undefined,
    onchange = undefined,
  }: {
    label?: string
    value?: string
    error?: string | boolean
    reserveErrorLine?: boolean
    success?: boolean
    disabled?: boolean
    id?: string
    type?: string
    name?: string
    autocomplete?: HTMLInputAttributes['autocomplete']
    placeholder?: string
    required?: boolean
    readonly?: boolean
    classNames?: InputClassNames
    leftIcon?: Snippet
    rightIcon?: Snippet
    onchange?: (event: Event) => void
  } = $props()

  const reduce = useReducedMotion()

  let generatedId = $state<string | undefined>(undefined)
  onMount(() => {
    if (!idProp) generatedId = `input-${Math.random().toString(36).slice(2, 9)}`
  })
  const id = $derived(idProp ?? generatedId)

  let focused = $state(false)
  let shaking = $state(false)

  const hasError = $derived(Boolean(error))
  const errorMessage = $derived(typeof error === 'string' ? error : null)

  // Shake the field when an error appears (upstream: `animate()` x keyframes).
  $effect(() => {
    if (hasError && !reduce()) shaking = true
  })
</script>

<div class={cn('flex flex-col gap-1.5', classNames?.root)}>
  {#if label}
    <label
      for={id}
      class={cn('px-1 text-sm font-medium text-foreground', classNames?.label)}
    >
      {label}
    </label>
  {/if}

  <div
    data-state={hasError ? 'error' : success ? 'success' : focused ? 'focused' : 'idle'}
    class={cn(
      'relative h-11 overflow-hidden rounded-full border transition-colors duration-200',
      'border-border',
      focused && !hasError && 'border-foreground/40 ring-2 ring-ring/40',
      hasError && 'border-destructive ring-2 ring-destructive/25',
      disabled && 'opacity-60',
      shaking && 'beui-input-shake',
      classNames?.field,
    )}
    onanimationend={() => (shaking = false)}
  >
    {#if leftIcon}
      <span
        class={cn(
          'pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center text-muted-foreground [&_svg]:h-4 [&_svg]:w-4',
          classNames?.leftIcon,
        )}
      >
        {@render leftIcon()}
      </span>
    {/if}

    <input
      {id}
      {type}
      {name}
      {autocomplete}
      {placeholder}
      {required}
      {readonly}
      {disabled}
      bind:value
      aria-invalid={hasError || undefined}
      aria-describedby={errorMessage && id ? `${id}-error` : undefined}
      class={cn(
        'peer h-full w-full bg-transparent text-base leading-6 text-foreground caret-foreground outline-none',
        'placeholder:text-muted-foreground/60',
        leftIcon ? 'pl-10' : 'pl-3.5',
        rightIcon || success ? 'pr-10' : 'pr-3.5',
        disabled && 'cursor-not-allowed',
        classNames?.input,
      )}
      {onchange}
      onfocus={() => (focused = true)}
      onblur={() => (focused = false)}
    />

    {#if success}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        class={cn(
          'absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-success',
          classNames?.successIcon,
        )}
      >
        <path
          class="beui-input-check"
          d="M5 12.5l4.5 4.5L19 7.5"
          pathLength="1"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    {:else if rightIcon}
      <span
        class={cn(
          'absolute right-0 top-0 flex h-full items-center text-muted-foreground [&_button]:grid [&_button]:size-11 [&_button]:place-items-center [&_svg]:h-4 [&_svg]:w-4',
          classNames?.rightIcon,
        )}
      >
        {@render rightIcon()}
      </span>
    {/if}
  </div>

  <div class={reserveErrorLine ? 'min-h-4' : 'contents'}>
    {#if errorMessage}
      <p
        id={id ? `${id}-error` : undefined}
        role="alert"
        class={cn('beui-input-error px-1 text-xs text-destructive', classNames?.errorMessage)}
      >
        {errorMessage}
      </p>
    {/if}
  </div>
</div>
