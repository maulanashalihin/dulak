import { Head, router, usePage } from "@inertiajs/react";
import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Layout from "../components/Layout";
import { Button } from "@/components/motion/button";
import { Table, type TableColumn } from "@/components/motion/table";
import { cn } from "@/lib/utils";
import type { Paginated, User } from "../../shared/types";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function pageUrl(page: number): string {
  return `/admin?page=${page}`;
}

const ROW_HEIGHT = 52;

export default function Admin({ users }: { users: Paginated<User> }) {
  const { props } = usePage();

  const { currentPage, lastPage } = users.meta;

  const columns = useMemo<TableColumn<User>[]>(
    () => [
      { key: "name", header: "Name", sortable: true, width: "1.2fr" },
      { key: "email", header: "Email", width: "1.6fr" },
      {
        key: "role",
        header: "Role",
        sortable: true,
        width: "130px",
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
        width: "140px",
        cell: (row) => formatDate(row.createdAt),
        sortValue: (row) => row.createdAt,
      },
    ],
    [],
  );

  if (props.auth.user?.role !== "admin") return null;

  return (
    <Layout>
      <Head title="Admin" />

      <div className="mb-8">
        <h1 className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">
          Admin
        </h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {users.meta.total} user{users.meta.total === 1 ? "" : "s"} total — page{" "}
          {currentPage} of {lastPage}.
        </p>
      </div>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-medium tracking-tight text-foreground">
            Users
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Sortable, resizable, reorderable.
          </p>
        </div>
        <Table
          data={users.data}
          columns={columns}
          getRowId={(row) => String(row.id)}
          resizable
          reorderable
          defaultSort={{ key: "createdAt", direction: "desc" }}
          rowHeight={ROW_HEIGHT}
          height={Math.min(480, ROW_HEIGHT * (Math.max(users.data.length, 1) + 1))}
          emptyState="No users yet."
          className="rounded-2xl"
        />
      </section>

      <nav
        className="mt-4 flex items-center justify-between gap-4"
        aria-label="Pagination"
      >
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => router.visit(pageUrl(currentPage - 1))}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {currentPage} of {lastPage}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage >= lastPage}
          onClick={() => router.visit(pageUrl(currentPage + 1))}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </nav>
    </Layout>
  );
}
