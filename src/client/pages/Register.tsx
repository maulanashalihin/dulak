import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import { Lock, Mail, UserRound, UserPlus } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { Button } from "@/components/motion/button/base";
import { StatefulButton } from "@/components/motion/button/stateful";

export default function Register({
  googleEnabled,
}: {
  googleEnabled: boolean;
}) {
  const { data, setData, post, processing, errors, clearErrors } = useForm({
    name: "",
    email: "",
    password: "",
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    post("/register");
  };

  return (
    <AuthLayout>
      <Head title="Register" />
      <h1 className="m-0 mb-1 text-2xl font-semibold tracking-tight text-foreground">
        Create your account
      </h1>
      <p className="mb-5 text-sm text-muted-foreground">
        Start building with the boilerplate in seconds.
      </p>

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
            Register with Google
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
          id="name"
          label="Name"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Ada Lovelace"
          leftIcon={<UserRound className="size-4" />}
          value={data.name}
          onChange={(v: string) => {
            clearErrors("name");
            setData("name", v);
          }}
          error={errors.name}
        />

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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          leftIcon={<Lock className="size-4" />}
          value={data.password}
          onChange={(v: string) => {
            clearErrors("password");
            setData("password", v);
          }}
          error={errors.password}
        />

        <StatefulButton
          type="submit"
          state={processing ? "loading" : "idle"}
          loadingText="Creating account…"
          successText="Created"
          icon={<UserPlus className="size-4" />}
          className="w-full"
        >
          Create account
        </StatefulButton>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account? <Link href="/login" className="font-medium text-foreground underline underline-offset-4 hover:opacity-80">Log in</Link>
      </p>
    </AuthLayout>
  );
}
