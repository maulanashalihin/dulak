import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import { Mail, Send } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { StatefulButton } from "@/components/motion/button/stateful";

export default function ForgotPassword({ status }: { status?: string }) {
  const { data, setData, post, processing, errors, clearErrors } = useForm({
    email: "",
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    post("/forgot-password");
  };

  return (
    <AuthLayout>
      <Head title="Forgot password" />
      <h1 className="m-0 mb-1 text-2xl font-semibold tracking-tight text-foreground">
        Reset your password
      </h1>
      <p className="mb-5 text-sm text-muted-foreground">
        Enter your email and we will send you a reset link.
      </p>

      {status === "sent" ? (
        <div
          className="mb-5 rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-foreground"
          role="status"
        >
          If that email is registered, a reset link has been sent. Check your
          inbox.
        </div>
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

        <StatefulButton
          type="submit"
          state={processing ? "loading" : "idle"}
          loadingText="Sending…"
          successText="Sent"
          icon={<Send className="size-4" />}
          className="w-full"
        >
          Send reset link
        </StatefulButton>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Remembered it? <Link href="/login" className="font-medium text-foreground underline underline-offset-4 hover:opacity-80">Back to login</Link>
      </p>
    </AuthLayout>
  );
}
