/** Shared maps/context for the beUI Card port (verbatim classes from
 *  be-ui `components/motion/card.tsx`). */
import type { ComputedRef } from "vue";

export type CardVariant = "outlined" | "muted";
export type CardSize = "default" | "compact";

export const CARD_SIZE_KEY = "beui-card-size";

export type CardSizeSource = ComputedRef<CardSize>;

export const VARIANT_CLASS: Record<CardVariant, string> = {
	outlined: "border-border bg-background",
	muted: "border-transparent bg-muted",
};

// Each part pads itself on the inline axis, so a part can be left out without
// the others losing their edges. The root owns the block padding and the gap.
export const ROOT_SIZE_CLASS: Record<CardSize, string> = {
	default: "gap-6 py-6",
	compact: "gap-4 py-4",
};

export const INSET_CLASS: Record<CardSize, string> = {
	default: "px-6",
	compact: "px-4",
};
