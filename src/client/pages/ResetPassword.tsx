import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import { KeyRound, Lock } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { StatefulButton } from "@/components/motion/button/stateful";

export default function ResetPassword({
  email,
  token,
}: {
  email: string;
  token: string;
}) {
  const { data, setData, post, processing, errors, clearErrors } = useForm({
    email,
    token,
    password: "",
    passwordConfirmation: "",
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    post("/reset-password");
  };

  return (
    <AuthLayout>
      <Head title="Reset password" />
      <h1 className="m-0 mb-1 text-2xl font-semibold tracking-tight text-foreground">
        Choose a new password
      </h1>
      <p className="mb-5 text-sm text-muted-foreground">
        Set a new password for <strong className="text-foreground">{email}</strong>.
      </p>

      <form onSubmit={submit} noValidate>
        <Field
          id="password"
          label="New password"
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

        <Field
          id="passwordConfirmation"
          label="Confirm password"
          type="password"
          name="passwordConfirmation"
          autoComplete="new-password"
          placeholder="Repeat the password"
          leftIcon={<KeyRound className="size-4" />}
          value={data.passwordConfirmation}
          onChange={(v: string) => {
            clearErrors("passwordConfirmation");
            setData("passwordConfirmation", v);
          }}
          error={errors.passwordConfirmation}
        />

        {errors.token ? (
          <p className="mb-4 text-xs text-destructive" role="alert">
            {errors.token}
          </p>
        ) : null}

        <StatefulButton
          type="submit"
          state={processing ? "loading" : "idle"}
          loadingText="Saving…"
          successText="Saved"
          icon={<KeyRound className="size-4" />}
          className="w-full"
        >
          Save new password
        </StatefulButton>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-foreground underline underline-offset-4 hover:opacity-80">Back to login</Link>
      </p>
    </AuthLayout>
  );
}
