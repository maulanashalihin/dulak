import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import { Mail, Lock, LogIn } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { StatefulButton } from "@/components/motion/button/stateful";
import { Button } from "@/components/motion/button/base";

export default function Login({
  googleEnabled,
  notice,
}: {
  googleEnabled: boolean;
  notice?: string | null;
}) {
  const { data, setData, post, processing, errors, clearErrors } = useForm({
    email: "",
    password: "",
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    post("/login");
  };

  return (
    <AuthLayout>
      <Head title="Login" />
      <h1 className="m-0 mb-1 text-2xl font-semibold tracking-tight text-foreground">
        Welcome back
      </h1>
      <p className="mb-5 text-sm text-muted-foreground">
        Log in to your account to continue.
      </p>

      {notice ? (
        <div
          className="mb-5 rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-foreground"
          role="status"
        >
          {notice}
        </div>
      ) : null}

      {googleEnabled ? (
        <>
          <Button
            variant="secondary"
            size="md"
            className="w-full rounded-full"
            onClick={() => {
              window.location.href = "/auth/google";
            }}
          >
            Log in with Google
          </Button>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      ) : null}

      <form onSubmit={submit} noValidate>
        <Field
          id="email"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          leftIcon={<Mail className="size-4" />}
          value={data.email}
          onChange={(v: string) => {
            clearErrors("email");
            setData("email", v);
          }}
          error={errors.email}
        />

        <Field
          id="password"
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          leftIcon={<Lock className="size-4" />}
          value={data.password}
          onChange={(v: string) => {
            clearErrors("password");
            setData("password", v);
          }}
          error={errors.password}
        />

        <div className="mb-4 -mt-1 flex justify-end">
          <Link href="/forgot-password" className="text-sm font-medium text-foreground underline underline-offset-4 hover:opacity-80">
            Forgot your password?
          </Link>
        </div>

        <StatefulButton
          type="submit"
          state={processing ? "loading" : "idle"}
          loadingText="Signing in…"
          successText="Signed in"
          icon={<LogIn className="size-4" />}
          className="w-full"
        >
          Sign in
        </StatefulButton>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        No account yet? <Link href="/register" className="font-medium text-foreground underline underline-offset-4 hover:opacity-80">Create one</Link>
      </p>
    </AuthLayout>
  );
}
