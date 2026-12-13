<script lang="ts">
  import { Link, useForm } from '@inertiajs/svelte'
  import AuthLayout from '../components/AuthLayout.svelte'
  import Field from '../components/Field.svelte'
  import Button from '../components/ui/Button.svelte'

  let { email, token }: { email: string; token: string } = $props()

  const form = useForm({
    email: email,
    token: token,
    password: '',
    passwordConfirmation: '',
  })

  function submit(e: SubmitEvent) {
    e.preventDefault()
    form.post('/reset-password')
  }
</script>

<svelte:head><title>Reset password</title></svelte:head>

<AuthLayout>
  <h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Choose a new password</h1>
  <p class="mb-6 text-muted-foreground">
    Set a new password for <strong>{email}</strong>.
  </p>

  <form onsubmit={submit} novalidate>
    <Field
      id="password"
      label="New password"
      type="password"
      name="password"
      autocomplete="new-password"
      error={form.errors.password}
      bind:value={form.password}
      onchange={() => form.clearErrors('password')}
      hint="At least 8 characters."
    />

    <Field
      id="passwordConfirmation"
      label="Confirm password"
      type="password"
      name="passwordConfirmation"
      autocomplete="new-password"
      error={form.errors.passwordConfirmation}
      bind:value={form.passwordConfirmation}
      onchange={() => form.clearErrors('passwordConfirmation')}
    />

    {#if form.errors.token}
      <p class="mb-4 text-xs text-destructive" role="alert">
        {form.errors.token}
      </p>
    {/if}

    <Button type="submit" class="w-full" disabled={form.processing}>
      {form.processing ? 'Saving…' : 'Save new password'}
    </Button>
  </form>

  <p class="mt-5 text-center text-sm text-muted-foreground">
    <Link
      href="/login"
      class="font-medium text-foreground underline-offset-4 hover:underline"
    >
      Back to login
    </Link>
  </p>
</AuthLayout>
