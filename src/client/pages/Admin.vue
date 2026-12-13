<script setup lang="ts">
import { Head, Link, usePage } from "@inertiajs/vue3";
import { computed } from "vue";
import Layout from "../components/Layout.vue";
import Badge from "../components/ui/Badge.vue";
import Card from "../components/ui/Card.vue";
import CardContent from "../components/ui/CardContent.vue";
import CardHeader from "../components/ui/CardHeader.vue";
import CardTitle from "../components/ui/CardTitle.vue";
import { buttonClasses } from "../components/ui/button";
import type { Paginated, User } from "../../shared/types";

const props = defineProps<{ users: Paginated<User> }>();

const page = usePage();
const user = computed(() => page.props.auth.user);
const currentPage = computed(() => props.users.meta.currentPage);
const lastPage = computed(() => props.users.meta.lastPage);

function formatDate(iso: string): string {
	return new Date(iso).toLocaleDateString(undefined, {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
}

function pageUrl(p: number): string {
	return `/admin?page=${p}`;
}
</script>

<template>
	<Head><title>Admin</title></Head>

	<Layout v-if="user && user.role === 'admin'">
		<h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">
			Admin
		</h1>
		<p class="mb-3 text-muted-foreground">
			{{ props.users.meta.total }}
			{{ props.users.meta.total === 1 ? "user" : "users" }} total — page
			{{ currentPage }} of {{ lastPage }}.
		</p>

		<Card>
			<CardHeader>
				<CardTitle as="h2">Users</CardTitle>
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
									Role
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
								v-for="u in props.users.data"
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
									<Badge
										:status="u.role === 'admin' ? 'warning' : 'neutral'"
										size="sm"
										:show-icon="false"
										class="capitalize"
									>
										{{ u.role }}
									</Badge>
								</td>
								<td class="whitespace-nowrap border-b border-border px-3 py-2.5 text-left">
									{{ formatDate(u.createdAt) }}
								</td>
							</tr>
							<tr v-if="props.users.data.length === 0">
								<td colspan="4" class="p-6 text-center text-muted-foreground">
									No users yet.
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</CardContent>
		</Card>

		<nav
			class="mt-4 flex items-center justify-between gap-4"
			aria-label="Pagination"
		>
			<Link
				v-if="currentPage > 1"
				:href="pageUrl(currentPage - 1)"
				:class="buttonClasses('ghost', 'md')"
			>
				Previous
			</Link>
			<span
				v-else
				:class="buttonClasses('ghost', 'md', false, 'pointer-events-none opacity-35')"
				aria-disabled="true"
			>
				Previous
			</span>
			<span class="text-sm text-muted-foreground">
				Page {{ currentPage }} of {{ lastPage }}
			</span>
			<Link
				v-if="currentPage < lastPage"
				:href="pageUrl(currentPage + 1)"
				:class="buttonClasses('ghost', 'md')"
			>
				Next
			</Link>
			<span
				v-else
				:class="buttonClasses('ghost', 'md', false, 'pointer-events-none opacity-35')"
				aria-disabled="true"
			>
				Next
			</span>
		</nav>
	</Layout>
</template>
