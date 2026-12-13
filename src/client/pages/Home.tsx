import { Head, Link } from "@inertiajs/react";
import { ArrowRight, Sparkles } from "lucide-react";
import Brand from "../components/Brand";
import { Button } from "@/components/motion/button";
import { Card, CardContent } from "@/components/motion/card";
import { useSession } from "../session";

/**
 * Public landing page — CDN-cacheable.
 *
 * Rendered with `{ public: true }`, no `auth.user` in Inertia props.
 * User identity comes from `useSession()` after hydration.
 */
export default function Home() {
  const { user, loading } = useSession();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-8">
      <div className="mx-auto w-full max-w-md text-center">
        <Brand href="/" className="mb-8 justify-center text-xl" />
        <Head title="Welcome" />
        <Card className="rounded-3xl">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="size-3.5" />
              Bun · Hono · Inertia · React
            </span>
            <h1 className="m-0 text-4xl font-semibold tracking-tight text-foreground">
              Dulak
            </h1>
            <p className="m-0 max-w-sm text-sm text-muted-foreground">
              A Bun + Hono + Inertia + React boilerplate with Cloudflare edge
              caching — now with a beUI motion interface.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {loading ? null : user ? (
                <Link href="/dashboard" className="hover:no-underline">
                  <Button variant="primary" size="md">
                    Go to Dashboard
                    <ArrowRight className="size-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/login" className="hover:no-underline">
                    <Button variant="primary" size="md">
                      Sign in
                      <ArrowRight className="size-4" />
                    </Button>
                  </Link>
                  <Link href="/register" className="hover:no-underline">
                    <Button variant="secondary" size="md">
                      Create account
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
