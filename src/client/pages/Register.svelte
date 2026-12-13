<script lang="ts">
  import { Link, useForm } from '@inertiajs/svelte'
  import AuthLayout from '../components/AuthLayout.svelte'
  import Field from '../components/Field.svelte'
  import Button from '../components/ui/Button.svelte'
  import ButtonLink from '../components/ui/ButtonLink.svelte'

  let { googleEnabled = false }: { googleEnabled?: boolean } = $props()

  const form = useForm({ name: '', email: '', password: '' })

  function submit(e: SubmitEvent) {
    e.preventDefault()
    form.post('/register')
  }
</script>

<svelte:head><title>Register</title></svelte:head>

<AuthLayout>
  <h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Create your account</h1>
  <p class="mb-6 text-muted-foreground">Start building with the boilerplate in seconds.</p>

  {#if googleEnabled}
    <ButtonLink variant="secondary" class="w-full" href="/auth/google">
      Register with Google
    </ButtonLink>
    <div class="flex items-center gap-3 text-xs text-muted-foreground my-5">
      <span class="flex-1 h-px bg-border"></span>
      or
      <span class="flex-1 h-px bg-border"></span>
    </div>
  {/if}

  <form onsubmit={submit} novalidate>
    <Field
      id="name"
      label="Name"
      type="text"
      name="name"
      autocomplete="name"
      error={form.errors.name}
      bind:value={form.name}
      onchange={() => form.clearErrors('name')}
    />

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

    <Field
      id="password"
      label="Password"
      type="password"
      name="password"
      autocomplete="new-password"
      error={form.errors.password}
      bind:value={form.password}
      onchange={() => form.clearErrors('password')}
      hint="At least 8 characters."
    />

    <Button type="submit" class="w-full" disabled={form.processing}>
      {form.processing ? 'Creating account…' : 'Create account'}
    </Button>
  </form>

  <p class="mt-5 text-center text-sm text-muted-foreground">
    Already have an account?
    <Link
      href="/login"
      class="font-medium text-foreground underline-offset-4 hover:underline"
    >
      Log in
    </Link>
  </p>
</AuthLayout>
