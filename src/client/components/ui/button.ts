/**
 * Shared class maps for the beUI Button port.
 * Verbatim from be-ui `components/motion/button/base.tsx` (VARIANT_CLASS /
 * SIZE_CLASS), so the Vue port renders pixel-identical to the React one.
 * `secondary`'s `hover:border-border` is upstream verbatim (no-op on hover).
 */
import { cn } from "./utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export const VARIANT_CLASS: Record<ButtonVariant, string> = {
	primary: "bg-primary text-primary-foreground hover:bg-primary/90",
	secondary: "border border-border bg-card text-foreground hover:border-border",
	ghost: "text-muted-foreground hover:text-foreground hover:bg-muted/60",
	outline:
		"border border-border bg-transparent text-foreground hover:bg-muted/60",
};

export const SIZE_CLASS: Record<ButtonSize, string> = {
	sm: "h-8 px-3 text-xs gap-1.5 rounded-full",
	md: "h-10 px-5 text-sm gap-2 rounded-full",
	lg: "h-12 px-6 text-base gap-2 rounded-full",
	icon: "h-8 w-8 rounded-full",
};

export const BUTTON_BASE_CLASS =
	"beui-button inline-flex items-center justify-center font-medium select-none disabled:pointer-events-none disabled:opacity-50";

/** Base classes only; the `beui-button` class (in `styles.css`) carries the
 *  transition, so no inline `style=` is emitted — the app CSP
 *  (`style-src 'self' 'nonce-…'`) blocks style attributes, including SSR'd
 *  ones (verified in browser console). Consumer `className` merges last
 *  (tailwind-merge), so e.g. `class="w-full"` or `rounded-full` overrides win. */
export function buttonClasses(
	variant: ButtonVariant,
	size: ButtonSize,
	ripple = false,
	className?: string,
): string {
	return cn(
		BUTTON_BASE_CLASS,
		ripple && "relative overflow-hidden",
		VARIANT_CLASS[variant],
		SIZE_CLASS[size],
		className,
	);
}
