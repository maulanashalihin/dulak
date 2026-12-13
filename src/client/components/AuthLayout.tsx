import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/motion/card";
import Brand from "./Brand";

/** Centered beUI card layout for the guest pages (login / register). */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-[420px]">
        <Card className="rounded-3xl border-border bg-card shadow-xl">
          <CardHeader className="items-center pb-0">
            <Brand href="/" />
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Bun · Hono · bun:sqlite · Inertia v3
        </p>
      </div>
    </main>
  );
}
