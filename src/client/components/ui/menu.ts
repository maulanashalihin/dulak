/**
 * Shared menu row classes, verbatim from be-ui
 * `components/motion/menu/menu-item-highlight.tsx` (MENU_ITEM_CLASS) plus
 * the row extras from `dropdown-menu/item-base.tsx` (glyph sizing).
 * Deviation: upstream rows use `cursor-default` (native-menu feel); here
 * navigational rows use `cursor-pointer` — template users expect it.
 * Upstream animates a gliding highlight behind the active row; this
 * template uses plain `hover:bg-muted` instead (documented in the
 * beui-vue skill) — visually equivalent at rest.
 */
export const MENU_ITEM_CLASS =
	"relative isolate flex w-full select-none items-center rounded-lg px-3 py-1.5 text-left text-sm outline-none cursor-pointer gap-2 [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0";

/** Upstream `DropdownMenuContent` panel surface (menu-panel.tsx), adapted
 *  from fixed positioning to absolute-in-wrapper for this port. */
export const MENU_PANEL_CLASS =
	"absolute z-50 min-w-48 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-background p-2 text-foreground shadow-[0_8px_24px_-8px_rgb(0_0_0/0.16)] outline-none animate-[menu-in_120ms_ease]";
