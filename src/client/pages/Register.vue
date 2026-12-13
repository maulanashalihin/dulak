<script setup lang="ts">
import { Head, Link, useForm } from "@inertiajs/vue3";
import AuthLayout from "../components/AuthLayout.vue";
import Field from "../components/Field.vue";
import Button from "../components/ui/Button.vue";
import ButtonLink from "../components/ui/ButtonLink.vue";

defineProps<{ googleEnabled?: boolean }>();

const form = useForm({ name: "", email: "", password: "" });


function submit() {
	form.post("/register");
}
</script>

<template>
	<Head><title>Register</title></Head>

	<AuthLayout>
		<h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Create your account</h1>
		<p class="text-muted-foreground mb-5">Start building with the boilerplate in seconds.</p>

		<template v-if="googleEnabled">
			<ButtonLink variant="secondary" class="w-full" href="/auth/google">
				Register with Google
			</ButtonLink>
			<div class="flex items-center gap-3 text-muted-foreground text-xs my-5">
				<span class="flex-1 h-px bg-border" />
				or
				<span class="flex-1 h-px bg-border" />
			</div>
		</template>

		<form @submit.prevent="submit" novalidate>
			<Field id="name" label="Name" type="text" name="name" autocomplete="name" :error="form.errors.name" :model-value="form.name" @update:model-value="form.name = $event" @change="form.clearErrors('name')" />

			<Field id="email" label="Email" type="email" name="email" autocomplete="email" :error="form.errors.email" :model-value="form.email" @update:model-value="form.email = $event" @change="form.clearErrors('email')" />

			<Field id="password" label="Password" type="password" name="password" autocomplete="new-password" :error="form.errors.password" :model-value="form.password" @update:model-value="form.password = $event" @change="form.clearErrors('password')" hint="At least 8 characters." />

			<Button type="submit" class="w-full" :disabled="form.processing">
				{{ form.processing ? "Creating account…" : "Create account" }}
			</Button>
		</form>

		<p class="mt-5 text-center text-muted-foreground text-sm">
			Already have an account? <Link href="/login" class="font-medium text-foreground underline-offset-4 hover:underline">Log in</Link>
		</p>
	</AuthLayout>
</template>
