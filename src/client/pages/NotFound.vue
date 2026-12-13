<script setup lang="ts">
import { Head, Link } from "@inertiajs/vue3";
import Layout from "../components/Layout.vue";
import { buttonClasses } from "../components/ui/button";
</script>

<template>
	<Head><title>Not found</title></Head>

	<Layout>
		<div class="flex flex-col items-start gap-4 py-10">
			<p class="m-0 text-6xl font-bold tracking-tight text-foreground">404</p>
			<h1 class="m-0 text-xl font-semibold tracking-tight text-foreground">
				Page not found
			</h1>
			<p class="m-0 text-muted-foreground">
				The page you are looking for does not exist.
			</p>
			<Link href="/dashboard" :class="buttonClasses('primary', 'md')">
				Go to dashboard
			</Link>
		</div>
	</Layout>
</template>
