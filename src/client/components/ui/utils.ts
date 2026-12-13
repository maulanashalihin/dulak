import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge class lists, resolving Tailwind conflicts (last wins) — the same
 *  helper be-ui components use (`@/lib/utils` there). */
export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}
