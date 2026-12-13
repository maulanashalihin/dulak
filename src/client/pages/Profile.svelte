<script lang="ts">
  import { router, useForm, usePage } from '@inertiajs/svelte'
  import Layout from '../components/Layout.svelte'
  import Field from '../components/Field.svelte'
  import Avatar from '../components/ui/Avatar.svelte'
  import Badge from '../components/ui/Badge.svelte'
  import Button from '../components/ui/Button.svelte'
  import Card from '../components/ui/Card.svelte'
  import CardContent from '../components/ui/CardContent.svelte'
  import CardHeader from '../components/ui/CardHeader.svelte'
  import CardTitle from '../components/ui/CardTitle.svelte'

  const page = usePage()
  const user = $derived(page.props.auth.user)

  type Phase = 'idle' | 'uploading' | 'done' | 'error'

  let info = $state(useForm({ name: '', email: '' }))
  let pass = $state(useForm({
    currentPassword: '',
    password: '',
    passwordConfirmation: '',
  }))
  let inputRef = $state<HTMLInputElement | null>(null)
  let phase = $state<Phase>('idle')
  let progress = $state(0)
  let message = $state<string | null>(null)
  let selectedName = $state<string | null>(null)

  // Initialize form defaults from user once available.
  $effect(() => {
    if (user) {
      info = useForm({ name: user.name, email: user.email })
    }
  })

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  /** Upload an avatar via regular multipart form-data. Files ≤ 100 MB use
   *  this path; the tus protocol at /uploads is reserved for larger
   *  resumable uploads. The server decodes, resizes and re-encodes the
   *  image to WebP with Bun.image before storing it. */
  function onFile(e: Event) {
    const target = e.target as HTMLInputElement
    const file = target.files?.[0]
    target.value = '' // allow re-selecting the same file
    if (!file) return

    phase = 'uploading'
    message = null
    progress = 0
    selectedName = file.name

    const fd = new FormData()
    fd.append('avatar', file)

    const xhr = new XMLHttpRequest()
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable)
        progress = Math.round((ev.loaded / ev.total) * 100)
    }
    xhr.onload = () => {
      if (xhr.status === 204) {
        phase = 'done'
        selectedName = null
        router.reload()
      } else {
        phase = 'error'
        message = `Request failed (HTTP ${xhr.status})`
      }
    }
    xhr.onerror = () => {
      phase = 'error'
      message = 'Network error'
    }
    xhr.open('POST', '/profile/avatar')
    xhr.send(fd)
  }

  function submitInfo(e: SubmitEvent) {
    e.preventDefault()
    info.patch('/profile')
  }

  function submitPass(e: SubmitEvent) {
    e.preventDefault()
    pass.post('/profile/password')
  }
</script>

<svelte:head><title>Profile</title></svelte:head>

{#if user}
  <Layout>
    <h1 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">Profile</h1>
    <p class="mb-3 text-muted-foreground">
      Manage your account — avatar, profile information and password.
    </p>

    <div class="grid grid-cols-[300px_1fr] gap-5 items-start max-md:grid-cols-1">
      <aside class="flex flex-col gap-4">
        <Card>
          <CardContent class="flex flex-col items-center gap-2 text-center">
            <Avatar src={user.avatarUrl ?? undefined} name={user.name} size="lg" />
            <CardTitle as="h2" class="text-lg font-semibold">
              {user.name}
            </CardTitle>
            <p class="m-0 text-sm text-muted-foreground">{user.email}</p>
            <div class="flex items-center justify-center gap-2 flex-wrap">
              <Badge
                status={user.role === 'admin' ? 'warning' : 'neutral'}
                size="sm"
                showIcon={false}
                class="capitalize"
              >
                {user.role}
              </Badge>
              <span class="text-sm text-muted-foreground">
                Member since {formatDate(user.createdAt)}
              </span>
            </div>

            <div class="flex flex-col items-center gap-2 w-full mt-3">
              <input
                bind:this={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                hidden
                onchange={onFile}
              />
              <Button
                type="button"
                disabled={phase === 'uploading'}
                onclick={() => inputRef?.click()}
              >
                {phase === 'uploading' ? 'Uploading…' : 'Change avatar'}
              </Button>
              {#if selectedName}
                <span class="text-sm text-muted-foreground">{selectedName}</span>
              {/if}
              {#if message}
                <p class="text-sm m-0 text-destructive">{message}</p>
              {/if}
              {#if phase === 'uploading'}
                <div
                  class="mt-4 h-2 w-full rounded-full bg-muted overflow-hidden"
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    class="h-full rounded-full bg-primary transition-[width] duration-[120ms] ease-out"
                    style:width={`${progress}%`}
                  ></div>
                </div>
              {/if}
              {#if phase === 'done'}
                <p class="font-semibold mt-3 m-0 text-success">Avatar updated.</p>
              {/if}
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
            <form onsubmit={submitInfo} novalidate>
              <Field
                id="name"
                label="Name"
                type="text"
                name="name"
                autocomplete="name"
                error={info.errors.name}
                bind:value={info.name}
                onchange={() => info.clearErrors('name')}
              />
              <Field
                id="email"
                label="Email"
                type="email"
                name="email"
                autocomplete="email"
                error={info.errors.email}
                bind:value={info.email}
                onchange={() => info.clearErrors('email')}
              />
              <Button type="submit" disabled={info.processing}>
                {info.processing ? 'Saving…' : 'Save changes'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle as="h2">Change password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onsubmit={submitPass} novalidate>
              <Field
                id="currentPassword"
                label="Current password"
                type="password"
                name="currentPassword"
                autocomplete="current-password"
                error={pass.errors.currentPassword}
                bind:value={pass.currentPassword}
                onchange={() => pass.clearErrors('currentPassword')}
              />
              <Field
                id="password"
                label="New password"
                type="password"
                name="password"
                autocomplete="new-password"
                error={pass.errors.password}
                bind:value={pass.password}
                onchange={() => pass.clearErrors('password')}
              />
              <Field
                id="passwordConfirmation"
                label="Confirm new password"
                type="password"
                name="passwordConfirmation"
                autocomplete="new-password"
                error={pass.errors.passwordConfirmation}
                bind:value={pass.passwordConfirmation}
                onchange={() => pass.clearErrors('passwordConfirmation')}
              />
              <Button type="submit" disabled={pass.processing}>
                {pass.processing ? 'Updating…' : 'Update password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  </Layout>
{/if}
