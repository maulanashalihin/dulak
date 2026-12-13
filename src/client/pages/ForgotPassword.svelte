<script lang="ts">
  import { Link, useForm } from '@inertiajs/svelte'
  import AuthLayout from '../components/AuthLayout.svelte'
  import Field from '../components/Field.svelte'
  import Alert from '../components/ui/Alert.svelte'
  import Button from '../components/ui/Button.svelte'

  let { status = undefined }: { status?: string } = $props()

  const form = useForm({ email: '' })

  function submit(e: SubmitEvent) {
    e.preventDefault()
    form.post('/forgot-password')
  }
</script>

<svelte:head><title>Forgot password</title></svelte:head>

<AuthLayout>
  <h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Reset your password</h1>
  <p class="mb-6 text-muted-foreground">Enter your email and we will send you a reset link.</p>

  {#if status === 'sent'}
    <Alert variant="success" class="mb-5">
      If that email is registered, a reset link has been sent. Check your inbox.
    </Alert>
  {/if}

  <form onsubmit={submit} novalidate>
    <Field
      id="email"
      label="Email"
      type="email"
      name="email"
      autocomplete="email"
      error={form.errors.email}
      bind:value={form.email}
      onchange={() => form.clearErrors('email')}
    />

    <Button type="submit" class="w-full" disabled={form.processing}>
      {form.processing ? 'Sending…' : 'Send reset link'}
    </Button>
  </form>

  <p class="mt-5 text-center text-sm text-muted-foreground">
    Remembered it?
    <Link
      href="/login"
      class="font-medium text-foreground underline-offset-4 hover:underline"
    >
      Back to login
    </Link>
  </p>
</AuthLayout>
