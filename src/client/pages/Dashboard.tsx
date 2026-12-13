import { Head, usePage } from "@inertiajs/react";
import { useMemo } from "react";
import { CalendarDays, ShieldCheck, Users } from "lucide-react";
import Layout from "../components/Layout";
import { AnimatedNumber } from "@/components/motion/animated-number";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/motion/card";
import { Table, type TableColumn } from "@/components/motion/table";
import { cn } from "@/lib/utils";
import type { DashboardStats, User } from "../../shared/types";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

function UserCell({ user }: { user: User }) {
  return (
    <span className="flex items-center gap-3">
      {user.avatarUrl ? (
        <img
          className="size-8 shrink-0 rounded-full object-cover"
          src={user.avatarUrl}
          alt=""
        />
      ) : (
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
          {initials(user.name)}
        </span>
      )}
      <span className="font-medium text-foreground">{user.name}</span>
    </span>
  );
}

const VALUE_CLASS =
  "text-3xl font-medium tracking-tight text-foreground tabular-nums";
const ROW_HEIGHT = 52;

export default function Dashboard({ stats }: { stats: DashboardStats }) {
  const { props } = usePage();
  const user = props.auth.user;

  const columns = useMemo<TableColumn<User>[]>(
    () => [
      {
        key: "name",
        header: "Name",
        sortable: true,
        width: "1.4fr",
        cell: (row) => <UserCell user={row} />,
      },
      { key: "email", header: "Email", width: "1.8fr" },
      {
        key: "role",
        header: "Role",
        sortable: true,
        width: "120px",
        cell: (row) => (
          <span
            className={cn(
              "inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize",
              row.role === "admin"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground",
            )}
          >
            {row.role}
          </span>
        ),
      },
      {
        key: "createdAt",
        header: "Joined",
        sortable: true,
        width: "150px",
        cell: (row) => formatDate(row.createdAt),
        sortValue: (row) => row.createdAt,
      },
    ],
    [],
  );

  if (!user) return null; // guarded server-side by requireAuth

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <Layout>
      <Head title="Dashboard" />

      <div className="mb-8">
        <p className="text-xs font-medium text-muted-foreground">{today}</p>
        <h1 className="mt-2 text-xl font-medium tracking-tight text-foreground sm:text-2xl">
          Dashboard
        </h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          You are signed in as{" "}
          <strong className="font-medium text-foreground">{user.email}</strong>{" "}
          — server-rendered, database-backed, and hydrated by Inertia v3.
        </p>
      </div>

      <section className="mb-8 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
        <Card size="compact">
          <CardHeader>
            <CardDescription>Total users</CardDescription>
            <CardAction>
              <span className="grid size-8 place-items-center rounded-full bg-muted text-muted-foreground">
                <Users aria-hidden="true" className="size-4" />
              </span>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className={VALUE_CLASS}>
              <AnimatedNumber value={stats.userCount} />
            </div>
          </CardContent>
        </Card>

        <Card size="compact">
          <CardHeader>
            <CardDescription>Role</CardDescription>
            <CardAction>
              <span className="grid size-8 place-items-center rounded-full bg-muted text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="size-4" />
              </span>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className={cn(VALUE_CLASS, "capitalize")}>{user.role}</div>
          </CardContent>
        </Card>

        <Card size="compact">
          <CardHeader>
            <CardDescription>Member since</CardDescription>
            <CardAction>
              <span className="grid size-8 place-items-center rounded-full bg-muted text-muted-foreground">
                <CalendarDays aria-hidden="true" className="size-4" />
              </span>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className={VALUE_CLASS}>{formatDate(user.createdAt)}</div>
          </CardContent>
        </Card>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-medium tracking-tight text-foreground">
            Recent users
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {stats.recentUsers.length} latest sign-up
            {stats.recentUsers.length === 1 ? "" : "s"}
          </p>
        </div>
        <Table
          data={stats.recentUsers}
          columns={columns}
          getRowId={(row) => String(row.id)}
          rowHeight={ROW_HEIGHT}
          height={Math.min(
            420,
            ROW_HEIGHT * (Math.max(stats.recentUsers.length, 1) + 1),
          )}
          emptyState="No users yet."
          className="rounded-2xl"
        />
      </section>
    </Layout>
  );
}
