import { Head, router, useForm, usePage } from "@inertiajs/react";
import type { FormEvent } from "react";
import { useRef, useState } from "react";
import { Camera, KeyRound, Save, UserRound } from "lucide-react";
import Layout from "../components/Layout";
import Field from "../components/Field";
import { Button } from "@/components/motion/button";
import { StatefulButton } from "@/components/motion/button/stateful";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/motion/card";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Profile() {
  const { props } = usePage();
  const user = props.auth.user;

  const info = useForm({ name: user?.name ?? "", email: user?.email ?? "" });
  const pass = useForm({
    currentPassword: "",
    password: "",
    passwordConfirmation: "",
  });
  const inputRef = useRef<HTMLInputElement>(null);

  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "uploading" | "done" | "error">(
    "idle",
  );
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  /** Avatar upload via multipart form-data (≤ 100 MB path). */
  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const target = e.target;
    const file = target.files?.[0];
    target.value = ""; // allow re-selecting the same file
    if (!file) return;

    setPhase("uploading");
    setMessage(null);
    setProgress(0);
    setSelectedName(file.name);

    const fd = new FormData();
    fd.append("avatar", file);

    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable)
        setProgress(Math.round((ev.loaded / ev.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status === 204) {
        setPhase("done");
        setSelectedName(null);
        router.reload();
      } else {
        setPhase("error");
        setMessage(`Request failed (HTTP ${xhr.status})`);
      }
    };
    xhr.onerror = () => {
      setPhase("error");
      setMessage("Network error");
    };
    xhr.open("POST", "/profile/avatar");
    xhr.send(fd);
  }

  const submitInfo = (e: FormEvent) => {
    e.preventDefault();
    info.patch("/profile");
  };

  const submitPass = (e: FormEvent) => {
    e.preventDefault();
    pass.post("/profile/password");
  };

  if (!user) return null; // guarded server-side by requireAuth

  return (
    <Layout>
      <Head title="Profile" />
      <h1 className="m-0 mb-1 text-2xl font-semibold tracking-tight text-foreground">
        Profile
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Manage your account — avatar, profile information and password.
      </p>

      <div className="grid grid-cols-[300px_1fr] items-start gap-5 max-md:grid-cols-1">
        <Card className="text-center">
          <CardContent className="flex flex-col items-center gap-2 pt-6">
            {user.avatarUrl ? (
              <img
                className="size-20 rounded-full object-cover ring-2 ring-border"
                src={user.avatarUrl}
                alt=""
              />
            ) : (
              <span className="grid size-20 place-items-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                {user.name
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((s) => s[0]?.toUpperCase() ?? "")
                  .join("") || "?"}
              </span>
            )}
            <h2 className="m-0 text-lg font-semibold text-foreground">{user.name}</h2>
            <p className="m-0 text-sm text-muted-foreground">{user.email}</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-block rounded-full bg-muted px-2 py-0.5 text-xs font-semibold capitalize text-muted-foreground">
                {user.role}
              </span>
              <span className="text-sm text-muted-foreground">
                Member since {formatDate(user.createdAt)}
              </span>
            </div>

            <div className="mt-3 flex w-full flex-col items-center gap-2">
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                hidden
                onChange={onFile}
              />
              <Button
                variant="secondary"
                size="md"
                disabled={phase === "uploading"}
                onClick={() => inputRef.current?.click()}
                className="w-full"
              >
                <Camera className="size-4" />
                {phase === "uploading" ? "Uploading…" : "Change avatar"}
              </Button>
              {selectedName ? (
                <span className="text-sm text-muted-foreground">{selectedName}</span>
              ) : null}
              {message ? (
                <p className="m-0 text-sm text-destructive">{message}</p>
              ) : null}
              {phase === "uploading" ? (
                <div
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-150 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              ) : null}
              {phase === "done" ? (
                <p className="m-0 font-semibold text-foreground">
                  Avatar updated.
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Profile information</CardTitle>
              <CardDescription>Update your name and email.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={submitInfo} noValidate>
                <Field
                  id="name"
                  label="Name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  leftIcon={<UserRound className="size-4" />}
                  value={info.data.name}
                  onChange={(v: string) => {
                    info.clearErrors("name");
                    info.setData("name", v);
                  }}
                  error={info.errors.name}
                />
                <Field
                  id="email"
                  label="Email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  leftIcon={<UserRound className="size-4" />}
                  value={info.data.email}
                  onChange={(v: string) => {
                    info.clearErrors("email");
                    info.setData("email", v);
                  }}
                  error={info.errors.email}
                />
                <StatefulButton
                  type="submit"
                  state={info.processing ? "loading" : "idle"}
                  loadingText="Saving…"
                  successText="Saved"
                  icon={<Save className="size-4" />}
                >
                  Save changes
                </StatefulButton>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h2">Change password</CardTitle>
              <CardDescription>Use at least 8 characters.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={submitPass} noValidate>
                <Field
                  id="currentPassword"
                  label="Current password"
                  type="password"
                  name="currentPassword"
                  autoComplete="current-password"
                  leftIcon={<KeyRound className="size-4" />}
                  value={pass.data.currentPassword}
                  onChange={(v: string) => {
                    pass.clearErrors("currentPassword");
                    pass.setData("currentPassword", v);
                  }}
                  error={pass.errors.currentPassword}
                />
                <Field
                  id="password"
                  label="New password"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  leftIcon={<KeyRound className="size-4" />}
                  value={pass.data.password}
                  onChange={(v: string) => {
                    pass.clearErrors("password");
                    pass.setData("password", v);
                  }}
                  error={pass.errors.password}
                />
                <Field
                  id="passwordConfirmation"
                  label="Confirm new password"
                  type="password"
                  name="passwordConfirmation"
                  autoComplete="new-password"
                  leftIcon={<KeyRound className="size-4" />}
                  value={pass.data.passwordConfirmation}
                  onChange={(v: string) => {
                    pass.clearErrors("passwordConfirmation");
                    pass.setData("passwordConfirmation", v);
                  }}
                  error={pass.errors.passwordConfirmation}
                />
                <StatefulButton
                  type="submit"
                  state={pass.processing ? "loading" : "idle"}
                  loadingText="Updating…"
                  successText="Updated"
                  icon={<KeyRound className="size-4" />}
                >
                  Update password
                </StatefulButton>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
