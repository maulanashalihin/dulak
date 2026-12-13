import { onMount } from 'svelte'

/**
 * Reactive `prefers-reduced-motion` flag (Svelte runes module) — SSR-safe:
 * starts `false` during SSR/first render (no `window`), resolves on mount,
 * and tracks live changes. The Svelte equivalent of be-ui's
 * `useReducedMotion()`. Usage: `const reduce = useReducedMotion()` then
 * read `reduce()` (a getter) in markup/effects.
 *
 * NOTE: no TS annotations in this file — Dulak's Bun Svelte plugin runs
 * `compileModule` on .svelte.ts sources without a TS transform, so type
 * annotations fail the build with a parse error (svelte-check still
 * typechecks the inferred types). The change handler is inlined so it
 * gets its parameter type contextually from `addEventListener`.
 */
export function useReducedMotion() {
	let reduce = $state(false)

	onMount(() => {
		const mq = matchMedia('(prefers-reduced-motion: reduce)')
		reduce = mq.matches
		const controller = new AbortController()
		mq.addEventListener(
			'change',
			(event) => {
				reduce = event.matches
			},
			{ signal: controller.signal },
		)
		return () => controller.abort()
	})

	return () => reduce
}
