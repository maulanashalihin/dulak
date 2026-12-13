<script setup lang="ts">
import { Head, Link, useForm } from "@inertiajs/vue3";
import AuthLayout from "../components/AuthLayout.vue";
import Field from "../components/Field.vue";
import Button from "../components/ui/Button.vue";
import Alert from "../components/ui/Alert.vue";

defineProps<{ status?: string }>();

const form = useForm({ email: "" });


function submit() {
	form.post("/forgot-password");
}
</script>

<template>
	<Head><title>Forgot password</title></Head>

	<AuthLayout>
		<h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Reset your password</h1>
		<p class="text-muted-foreground mb-5">Enter your email and we will send you a reset link.</p>

		<Alert v-if="status === 'sent'" variant="success" class="mb-5">
			If that email is registered, a reset link has been sent. Check your inbox.
		</Alert>

		<form @submit.prevent="submit" novalidate>
			<Field id="email" label="Email" type="email" name="email" autocomplete="email" :error="form.errors.email" :model-value="form.email" @update:model-value="form.email = $event" @change="form.clearErrors('email')" />

			<Button type="submit" class="w-full" :disabled="form.processing">
				{{ form.processing ? "Sending…" : "Send reset link" }}
			</Button>
		</form>

		<p class="mt-5 text-center text-muted-foreground text-sm">
			Remembered it? <Link href="/login" class="font-medium text-foreground underline-offset-4 hover:underline">Back to login</Link>
		</p>
	</AuthLayout>
</template>
