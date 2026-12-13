<script lang="ts">
  import { Link, useForm } from '@inertiajs/svelte'
  import AuthLayout from '../components/AuthLayout.svelte'
  import Field from '../components/Field.svelte'
  import Alert from '../components/ui/Alert.svelte'
  import Button from '../components/ui/Button.svelte'
  import ButtonLink from '../components/ui/ButtonLink.svelte'

  let { googleEnabled = false, notice = null }: { googleEnabled?: boolean; notice?: string | null } =
    $props()

  const form = useForm({ email: '', password: '' })

  function submit(e: SubmitEvent) {
    e.preventDefault()
    form.post('/login')
  }
</script>

<svelte:head><title>Login</title></svelte:head>

<AuthLayout>
  <h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Welcome back</h1>
  <p class="mb-6 text-muted-foreground">Log in to your account to continue.</p>

  {#if notice}
    <Alert variant="success" class="mb-5">{notice}</Alert>
  {/if}

  {#if googleEnabled}
    <ButtonLink variant="secondary" class="w-full" href="/auth/google">
      Log in with Google
    </ButtonLink>
    <div class="flex items-center gap-3 text-xs text-muted-foreground my-5">
      <span class="flex-1 h-px bg-border"></span>
      or
      <span class="flex-1 h-px bg-border"></span>
    </div>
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

    <Field
      id="password"
      label="Password"
      type="password"
      name="password"
      autocomplete="current-password"
      error={form.errors.password}
      bind:value={form.password}
      onchange={() => form.clearErrors('password')}
    />

    <div class="flex justify-end -mt-1 mb-4">
      <Link
        href="/forgot-password"
        class="text-sm font-medium text-foreground underline-offset-4 hover:underline"
      >
        Forgot your password?
      </Link>
    </div>

    <Button type="submit" class="w-full" disabled={form.processing}>
      {form.processing ? 'Signing in…' : 'Sign in'}
    </Button>
  </form>

  <p class="mt-5 text-center text-sm text-muted-foreground">
    No account yet?
    <Link
      href="/register"
      class="font-medium text-foreground underline-offset-4 hover:underline"
    >
      Create one
    </Link>
  </p>
</AuthLayout>
