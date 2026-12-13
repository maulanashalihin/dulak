<script lang="ts">
  /**
   * beUI-backed field: label + animated `ui/Input` + inline validation error.
   * Mirrors dulak-beui's `Field.tsx` (Vue port: `components/Field.vue`).
   *
   * `reserveErrorLine` defaults to **false**: reserving an empty 16px line
   * under every field inflates all gaps (measured in browser). Enable only
   * where validation layout-shift truly matters.
   */
  import type { Snippet } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'
  import Input, { type InputClassNames } from './ui/Input.svelte'

  let {
    id,
    label,
    value = $bindable(''),
    error = undefined,
    hint = undefined,
    success = false,
    disabled = false,
    reserveErrorLine = false,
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
    id: string
    label: string
    value?: string
    error?: string | boolean
    hint?: string
    success?: boolean
    disabled?: boolean
    reserveErrorLine?: boolean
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
</script>

<div class="mb-4">
  <Input
    bind:value
    {id}
    {label}
    {error}
    {success}
    {disabled}
    {reserveErrorLine}
    {type}
    {name}
    {autocomplete}
    {placeholder}
    {required}
    {readonly}
    {classNames}
    {leftIcon}
    {rightIcon}
    {onchange}
  />
  {#if hint}
    <p class="mt-1 px-1 text-xs text-muted-foreground">{hint}</p>
  {/if}
</div>
