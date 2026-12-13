<script setup lang="ts">
import { Link, useForm } from "@inertiajs/vue3";
import AuthLayout from "../components/AuthLayout.vue";
import Field from "../components/Field.vue";
import Button from "../components/ui/Button.vue";
import ButtonLink from "../components/ui/ButtonLink.vue";
import Alert from "../components/ui/Alert.vue";
import { Head } from "@inertiajs/vue3";

defineProps<{ googleEnabled?: boolean; notice?: string | null }>();

const form = useForm({ email: "", password: "" });


function submit() {
	form.post("/login");
}
</script>

<template>
	<Head><title>Login</title></Head>

	<AuthLayout>
		<h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Welcome back</h1>
		<p class="text-muted-foreground mb-5">Log in to your account to continue.</p>

		<Alert v-if="notice" variant="success" class="mb-5">{{ notice }}</Alert>

		<template v-if="googleEnabled">
			<ButtonLink variant="secondary" class="w-full" href="/auth/google">
				Log in with Google
			</ButtonLink>
			<div class="flex items-center gap-3 text-muted-foreground text-xs my-5">
				<span class="flex-1 h-px bg-border" />
				or
				<span class="flex-1 h-px bg-border" />
			</div>
		</template>

		<form @submit.prevent="submit" novalidate>
			<Field id="email" label="Email" type="email" name="email" autocomplete="email" :error="form.errors.email" :model-value="form.email" @update:model-value="form.email = $event" @change="form.clearErrors('email')" />

			<Field id="password" label="Password" type="password" name="password" autocomplete="current-password" :error="form.errors.password" :model-value="form.password" @update:model-value="form.password = $event" @change="form.clearErrors('password')" />

			<div class="flex justify-end -mt-1 mb-4">
				<Link href="/forgot-password" class="text-sm font-medium text-foreground underline-offset-4 hover:underline">
					Forgot your password?
				</Link>
			</div>

			<Button type="submit" class="w-full" :disabled="form.processing">
				{{ form.processing ? "Signing in…" : "Sign in" }}
			</Button>
		</form>

		<p class="mt-5 text-center text-muted-foreground text-sm">
			No account yet? <Link href="/register" class="font-medium text-foreground underline-offset-4 hover:underline">Create one</Link>
		</p>
	</AuthLayout>
</template>
