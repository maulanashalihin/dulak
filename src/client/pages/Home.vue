<script setup lang="ts">
import { Head, Link } from "@inertiajs/vue3";
import Brand from "../components/Brand.vue";
import { buttonClasses } from "../components/ui/button";
import { session } from "../session";
</script>

<template>
	<Head><title>Welcome</title></Head>

	<main
		class="flex min-h-screen items-center justify-center bg-[radial-gradient(700px_320px_at_50%_-10%,color-mix(in_oklch,var(--accent)_16%,transparent),transparent_70%)] bg-background p-8"
	>
		<div class="mx-auto max-w-md text-center">
			<Brand href="/" class="mb-8 text-xl" />
			<h1 class="mb-2 text-4xl font-bold tracking-tight text-foreground">
				Dulak
			</h1>
			<p class="mb-8 text-muted-foreground">
				A Bun + Hono + Inertia + Vue boilerplate with Cloudflare edge caching.
			</p>

			<div class="flex flex-wrap justify-center gap-3">
				<template v-if="session.loading"><!-- wait for session --></template>
				<Link
					v-else-if="session.user"
					href="/dashboard"
					:class="buttonClasses('primary', 'md')"
				>
					Go to Dashboard
				</Link>
				<template v-else>
					<Link href="/login" :class="buttonClasses('primary', 'md')">
						Sign in
					</Link>
					<Link href="/register" :class="buttonClasses('ghost', 'md')">
						Create account
					</Link>
				</template>
			</div>
		</div>
	</main>
</template>
