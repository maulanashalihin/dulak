/**
 * Placeholder for AOT builds — do not edit by hand.
 *
 * `scripts/compile.ts` intercepts imports of this module through a
 * Bun.build plugin and substitutes the real `dist/` contents
 * (manifest + asset texts) computed at compile time, so a compiled
 * binary serves assets with no `dist/` on disk. Plain `bun run`,
 * the dev server, and tests never trigger the plugin: this empty
 * placeholder loads instead and `assets.ts` falls through to disk.
 */
import type { InertiaAssets } from './inertia'

export const manifest: InertiaAssets | null = null
export const files: Record<string, string> = {}
