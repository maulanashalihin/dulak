<script setup lang="ts">
import { Head, usePage } from "@inertiajs/vue3";
import { computed } from "vue";
import Layout from "../components/Layout.vue";
import Card from "../components/ui/Card.vue";
import CardContent from "../components/ui/CardContent.vue";
import CardHeader from "../components/ui/CardHeader.vue";
import CardTitle from "../components/ui/CardTitle.vue";
import type { DashboardStats } from "../../shared/types";

const props = defineProps<{ stats: DashboardStats }>();

const page = usePage();
const user = computed(() => page.props.auth.user);

function formatDate(iso: string): string {
	return new Date(iso).toLocaleDateString(undefined, {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
}
</script>

<template>
	<Head><title>Dashboard</title></Head>

	<Layout v-if="user">
		<h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">
			Dashboard
		</h1>
		<p class="mb-3 text-muted-foreground">
			You are signed in as <strong>{{ user.email }}</strong> — this page is
			server-rendered, database-backed, and hydrated by Inertia v3.
		</p>

		<section
			class="my-6 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4"
		>
			<Card size="compact">
				<CardContent>
					<span class="block text-xl font-bold text-foreground">{{
						props.stats.userCount
					}}</span>
					<span class="block text-muted-foreground">Total users</span>
				</CardContent>
			</Card>
			<Card size="compact">
				<CardContent>
					<span class="block text-xl font-bold capitalize text-foreground">{{
						user.role
					}}</span>
					<span class="block text-muted-foreground">Role</span>
				</CardContent>
			</Card>
			<Card size="compact">
				<CardContent>
					<span class="block text-xl font-bold text-foreground">{{
						formatDate(user.createdAt)
					}}</span>
					<span class="block text-muted-foreground">Member since</span>
				</CardContent>
			</Card>
		</section>

		<Card>
			<CardHeader>
				<CardTitle as="h2">Recent users</CardTitle>
			</CardHeader>
			<CardContent>
				<div class="overflow-x-auto">
					<table class="w-full border-collapse text-sm">
						<thead>
							<tr>
								<th
									class="whitespace-nowrap border-b border-border bg-background px-3 py-2.5 text-left text-xs uppercase tracking-wider text-muted-foreground"
								>
									Name
								</th>
								<th
									class="whitespace-nowrap border-b border-border bg-background px-3 py-2.5 text-left text-xs uppercase tracking-wider text-muted-foreground"
								>
									Email
								</th>
								<th
									class="whitespace-nowrap border-b border-border bg-background px-3 py-2.5 text-left text-xs uppercase tracking-wider text-muted-foreground"
								>
									Joined
								</th>
							</tr>
						</thead>
						<tbody class="[&>tr:last-child>td]:border-b-0">
							<tr
								v-for="u in props.stats.recentUsers"
								:key="u.id"
								class="transition-colors hover:bg-muted"
							>
								<td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
									{{ u.name }}
								</td>
								<td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
									{{ u.email }}
								</td>
								<td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
									{{ formatDate(u.createdAt) }}
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</CardContent>
		</Card>
	</Layout>
</template>
