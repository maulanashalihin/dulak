<script setup lang="ts">
import { Head, Link, useForm } from "@inertiajs/vue3";
import AuthLayout from "../components/AuthLayout.vue";
import Field from "../components/Field.vue";
import Button from "../components/ui/Button.vue";

const props = defineProps<{ email: string; token: string }>();

const form = useForm({
	email: props.email,
	token: props.token,
	password: "",
	passwordConfirmation: "",
});


function submit() {
	form.post("/reset-password");
}
</script>

<template>
	<Head><title>Reset password</title></Head>

	<AuthLayout>
		<h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Choose a new password</h1>
		<p class="text-muted-foreground mb-5">
			Set a new password for <strong>{{ email }}</strong>.
		</p>

		<form @submit.prevent="submit" novalidate>
			<Field id="password" label="New password" type="password" name="password" autocomplete="new-password" :error="form.errors.password" :model-value="form.password" @update:model-value="form.password = $event" @change="form.clearErrors('password')" hint="At least 8 characters." />

			<Field id="passwordConfirmation" label="Confirm password" type="password" name="passwordConfirmation" autocomplete="new-password" :error="form.errors.passwordConfirmation" :model-value="form.passwordConfirmation" @update:model-value="form.passwordConfirmation = $event" @change="form.clearErrors('passwordConfirmation')" />

			<p v-if="form.errors.token" class="text-destructive text-xs mb-4" role="alert">
				{{ form.errors.token }}
			</p>

			<Button type="submit" class="w-full" :disabled="form.processing">
				{{ form.processing ? "Saving…" : "Save new password" }}
			</Button>
		</form>

		<p class="mt-5 text-center text-muted-foreground text-sm">
			<Link href="/login" class="font-medium text-foreground underline-offset-4 hover:underline">Back to login</Link>
		</p>
	</AuthLayout>
</template>
