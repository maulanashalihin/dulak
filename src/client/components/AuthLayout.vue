<script setup lang="ts">
import Brand from "./Brand.vue";
import Card from "./ui/Card.vue";
import CardContent from "./ui/CardContent.vue";
import CardHeader from "./ui/CardHeader.vue";
</script>

<template>
	<main class="flex min-h-screen items-center justify-center bg-background p-6">
		<div class="w-full max-w-[420px]">
			<Card class="rounded-3xl bg-card shadow-xl">
				<CardHeader class="items-center pb-0">
					<Brand href="/" />
				</CardHeader>
				<CardContent>
					<slot />
				</CardContent>
			</Card>
			<p class="mt-4 text-center text-xs text-muted-foreground">
				Bun · Hono · bun:sqlite · Inertia v3
			</p>
		</div>
	</main>
</template>
