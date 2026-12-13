<script setup lang="ts">
import { Link } from "@inertiajs/vue3";
import { cn } from "./ui/utils";

const props = defineProps<{ href: string; class?: string }>();
</script>

<template>
	<Link
		:href="props.href"
		:class="
			cn(
				'inline-flex items-center gap-2 font-bold tracking-tight text-foreground hover:no-underline',
				props.class,
			)
		"
	>
		<!-- Dulak logo mark: the “D” glyph from the favicon in
		     `src/server/inertia.ts` (canonical logo; the stock Brand bolt
		     is not it). Geometry verbatim; fills use beUI tokens
		     (primary/primary-foreground) instead of fixed #171717/white
		     so the mark inverts correctly in dark mode. -->
		<svg
			class="shrink-0"
			viewBox="0 0 32 32"
			width="28"
			height="28"
			aria-hidden="true"
		>
			<rect width="32" height="32" rx="8" fill="var(--primary)" />
			<path
				d="M12 9h2.2c5.6 0 9.3 3.1 9.3 7s-3.7 7-9.3 7H12V9Z"
				fill="none"
				stroke="var(--primary-foreground)"
				stroke-width="5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<rect
				x="16"
				y="18.2"
				width="4.4"
				height="2.2"
				rx="1.1"
				fill="var(--primary)"
			/>
		</svg>
		<span class="group-data-[state=collapsed]/sidebar:hidden">Dulak</span>
	</Link>
</template>
