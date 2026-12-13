<script setup lang="ts">
import { Head, router, useForm, usePage } from "@inertiajs/vue3";
import { computed, ref } from "vue";
import Layout from "../components/Layout.vue";
import Field from "../components/Field.vue";
import Avatar from "../components/ui/Avatar.vue";
import Badge from "../components/ui/Badge.vue";
import Button from "../components/ui/Button.vue";
import Card from "../components/ui/Card.vue";
import CardContent from "../components/ui/CardContent.vue";
import CardHeader from "../components/ui/CardHeader.vue";
import CardTitle from "../components/ui/CardTitle.vue";

const page = usePage();
const user = computed(() => page.props.auth.user);

type Phase = "idle" | "uploading" | "done" | "error";

// Forms are seeded from the user once (available at setup via initialPage).
const info = ref(
	useForm({
		name: user.value?.name ?? "",
		email: user.value?.email ?? "",
	}),
);
const pass = ref(
	useForm({
		currentPassword: "",
		password: "",
		passwordConfirmation: "",
	}),
);
const inputRef = ref<HTMLInputElement | null>(null);
const selectedName = ref<string | null>(null);
const phase = ref<Phase>("idle");
const progress = ref(0);
const message = ref<string | null>(null);

function formatDate(iso: string): string {
	return new Date(iso).toLocaleDateString(undefined, {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
}

/** Upload an avatar via regular multipart form-data. Files ≤ 100 MB use
 *  this path; the tus protocol at /uploads is reserved for larger
 *  resumable uploads. The server decodes, resizes and re-encodes the
 *  image to WebP with Bun.image before storing it. */
function onFile(e: Event) {
	const target = e.target as HTMLInputElement;
	const file = target.files?.[0];
	target.value = ""; // allow re-selecting the same file
	if (!file) return;

	phase.value = "uploading";
	message.value = null;
	progress.value = 0;
	selectedName.value = file.name;

	const fd = new FormData();
	fd.append("avatar", file);

	const xhr = new XMLHttpRequest();
	xhr.upload.onprogress = (ev) => {
		if (ev.lengthComputable)
			progress.value = Math.round((ev.loaded / ev.total) * 100);
	};
	xhr.onload = () => {
		if (xhr.status === 204) {
			phase.value = "done";
			selectedName.value = null;
			router.reload();
		} else {
			phase.value = "error";
			message.value = `Request failed (HTTP ${xhr.status})`;
		}
	};
	xhr.onerror = () => {
		phase.value = "error";
		message.value = "Network error";
	};
	xhr.open("POST", "/profile/avatar");
	xhr.send(fd);
}

function submitInfo() {
	info.value.patch("/profile");
}

function submitPass() {
	pass.value.post("/profile/password");
}
</script>

<template>
	<Head><title>Profile</title></Head>

	<Layout v-if="user">
		<h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">
			Profile
		</h1>
		<p class="mb-3 text-muted-foreground">
			Manage your account — avatar, profile information and password.
		</p>

		<div class="grid grid-cols-[300px_1fr] items-start gap-5 max-md:grid-cols-1">
			<aside class="flex flex-col gap-4">
				<Card>
					<CardContent class="flex flex-col items-center gap-2 text-center">
						<Avatar
							:src="user.avatarUrl ?? undefined"
							:name="user.name"
							size="lg"
						/>
						<CardTitle as="h2" class="text-lg font-semibold">
							{{ user.name }}
						</CardTitle>
						<p class="m-0 text-sm text-muted-foreground">{{ user.email }}</p>
						<div class="flex flex-wrap items-center justify-center gap-2">
							<Badge
								:status="user.role === 'admin' ? 'warning' : 'neutral'"
								size="sm"
								:show-icon="false"
								class="capitalize"
							>
								{{ user.role }}
							</Badge>
							<span class="text-sm text-muted-foreground">
								Member since {{ formatDate(user.createdAt) }}
							</span>
						</div>

						<div class="mt-3 flex w-full flex-col items-center gap-2">
							<input
								ref="inputRef"
								type="file"
								accept="image/png,image/jpeg,image/gif,image/webp"
								hidden
								@change="onFile"
							/>
							<Button
								type="button"
								:disabled="phase === 'uploading'"
								@click="inputRef?.click()"
							>
								{{
									phase === "uploading" ? "Uploading…" : "Change avatar"
								}}
							</Button>
							<span v-if="selectedName" class="text-sm text-muted-foreground">
								{{ selectedName }}
							</span>
							<p v-if="message" class="m-0 text-sm text-destructive">
								{{ message }}
							</p>
							<div
								v-if="phase === 'uploading'"
								class="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted"
								role="progressbar"
								:aria-valuenow="progress"
								aria-valuemin="0"
								aria-valuemax="100"
							>
								<div
									class="h-full rounded-full bg-primary transition-[width] duration-[120ms] ease-out"
									:style="{ width: `${progress}%` }"
								></div>
							</div>
							<p v-if="phase === 'done'" class="m-0 mt-3 font-semibold text-success">
								Avatar updated.
							</p>
						</div>
					</CardContent>
				</Card>
			</aside>

			<div class="flex flex-col gap-5">
				<Card>
					<CardHeader>
						<CardTitle as="h2">Profile information</CardTitle>
					</CardHeader>
					<CardContent>
						<form @submit.prevent="submitInfo" novalidate>
							<Field id="name" label="Name" type="text" name="name" autocomplete="name" :error="info.errors.name" :model-value="info.name" @update:model-value="info.name = $event" @change="info.clearErrors('name')" />
							<Field id="email" label="Email" type="email" name="email" autocomplete="email" :error="info.errors.email" :model-value="info.email" @update:model-value="info.email = $event" @change="info.clearErrors('email')" />
							<Button type="submit" :disabled="info.processing">
								{{ info.processing ? "Saving…" : "Save changes" }}
							</Button>
						</form>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle as="h2">Change password</CardTitle>
					</CardHeader>
					<CardContent>
						<form @submit.prevent="submitPass" novalidate>
							<Field id="currentPassword" label="Current password" type="password" name="currentPassword" autocomplete="current-password" :error="pass.errors.currentPassword" :model-value="pass.currentPassword" @update:model-value="pass.currentPassword = $event" @change="pass.clearErrors('currentPassword')" />
							<Field id="password" label="New password" type="password" name="password" autocomplete="new-password" :error="pass.errors.password" :model-value="pass.password" @update:model-value="pass.password = $event" @change="pass.clearErrors('password')" />
							<Field id="passwordConfirmation" label="Confirm new password" type="password" name="passwordConfirmation" autocomplete="new-password" :error="pass.errors.passwordConfirmation" :model-value="pass.passwordConfirmation" @update:model-value="pass.passwordConfirmation = $event" @change="pass.clearErrors('passwordConfirmation')" />
							<Button type="submit" :disabled="pass.processing">
								{{ pass.processing ? "Updating…" : "Update password" }}
							</Button>
						</form>
					</CardContent>
				</Card>
			</div>
		</div>
	</Layout>
</template>
