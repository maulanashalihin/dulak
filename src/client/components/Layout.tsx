import { router, usePage } from "@inertiajs/react";
import {
  Bell,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  PanelLeft,
  Search,
  ShieldCheck,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Role, SharedPageProps } from "../../shared/types";
import {
  AnimatedSidebar,
  AnimatedSidebarClose,
  AnimatedSidebarContent,
  AnimatedSidebarFooter,
  AnimatedSidebarGroup,
  AnimatedSidebarGroupContent,
  AnimatedSidebarGroupLabel,
  AnimatedSidebarHeader,
  AnimatedSidebarInset,
  AnimatedSidebarMenu,
  AnimatedSidebarMenuItem,
  AnimatedSidebarProvider,
  AnimatedSidebarRail,
  AnimatedSidebarTrigger,
} from "@/components/motion/animated-sidebar";
import { AnimatedSidebarMenuButton } from "@/components/motion/animated-sidebar/menu-button";
import {
  AnimatedToastStack,
  type ToastInput,
} from "@/components/motion/animated-toast-stack";
import { useAnimatedToastStack } from "@/components/motion/animated-toast-stack/use-animated-toast-stack";
import { Button } from "@/components/motion/button";
import { CommandPalette, type CommandItem } from "@/components/motion/command-palette";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/motion/dropdown-menu";
import { ThemeToggle } from "@/components/motion/theme-toggle";
import { Tooltip } from "@/components/motion/tooltip";
import Brand from "./Brand";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: Role[];
  /** Match prefix so `/admin` highlights on `/admin?page=2`. */
  match?: (path: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    match: (p) => p === "/dashboard" || p.startsWith("/dashboard"),
  },
  {
    href: "/profile",
    label: "Profile",
    icon: UserRound,
    match: (p) => p === "/profile" || p.startsWith("/profile"),
  },
  {
    href: "/admin",
    label: "Admin",
    roles: ["admin"],
    icon: ShieldCheck,
    match: (p) => p === "/admin" || p.startsWith("/admin"),
  },
];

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

/**
 * beUI app shell, composed after the AnimatedSidebar preview pattern:
 * provider > sidebar (header / grouped menu / user footer / rail) + inset
 * (trigger + divider + current view, palette search, actions). Only the
 * mobile drawer is controlled (documented provider API) so route changes
 * can close it; everything else is unmanaged component state.
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  const { props, flash, url } = usePage<SharedPageProps>();
  const user = props.auth.user;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const {
    toasts,
    showToast,
    dismissToast,
    pause,
    resume,
  } = useAnimatedToastStack({ defaultDuration: 4200, limit: 5 });
  const flashed = useRef("");

  // Close the mobile drawer on route change (menu buttons also close it on
  // select; this covers dropdown navigation and back/forward).
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional — run on every navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [url]);

  // Server flash → beUI toast island (once per flash payload).
  useEffect(() => {
    const key = `${flash.success ?? ""}|${flash.error ?? ""}`;
    if (!key || key === "|" || flashed.current === key) return;
    flashed.current = key;
    const base: ToastInput[] = [];
    if (flash.success) {
      base.push({
        status: "success",
        title: "Done",
        description: String(flash.success),
      });
    }
    if (flash.error) {
      base.push({
        status: "error",
        title: "Something went wrong",
        description: String(flash.error),
      });
    }
    for (const t of base) showToast(t);
  }, [flash.success, flash.error, showToast]);

  const currentPath = url?.split("?")[0] ?? "";
  const items = NAV_ITEMS.filter(
    (i) => !i.roles || (user && i.roles.includes(user.role)),
  );
  const activeItem = items.find((i) =>
    i.match ? i.match(currentPath) : currentPath === i.href,
  );

  const go = (href: string) => router.visit(href);
  const handleLogout = () => router.post("/logout");

  const notify = () =>
    showToast({
      status: "info",
      title: "No new notifications",
      description: "You're all caught up.",
    });

  const paletteItems: CommandItem[] = [
    ...items.map((item) => ({
      id: item.href,
      label: `Go to ${item.label}`,
      group: "Navigation",
      icon: item.icon,
      onSelect: () => go(item.href),
    })),
    ...(user
      ? [
          {
            id: "logout",
            label: "Log out",
            group: "Actions",
            icon: LogOut,
            onSelect: handleLogout,
          },
        ]
      : []),
  ];

  return (
    <AnimatedSidebarProvider
      openMobile={mobileOpen}
      onOpenMobileChange={setMobileOpen}
    >
      <AnimatedSidebar collapsible="icon" ariaLabel="Primary">
        <AnimatedSidebarHeader className="p-3 pb-2">
          <div className="flex min-h-11 items-center gap-3 overflow-hidden px-2">
            <Brand href={user ? "/dashboard" : "/login"} />
            <AnimatedSidebarClose className="ml-auto text-muted-foreground hover:bg-muted md:hidden">
              <X aria-hidden="true" className="size-4" />
            </AnimatedSidebarClose>
          </div>
        </AnimatedSidebarHeader>

        <AnimatedSidebarContent className="px-2 pt-1">
          <AnimatedSidebarGroup className="pb-2">
            <AnimatedSidebarGroupLabel>Menu</AnimatedSidebarGroupLabel>
            <AnimatedSidebarGroupContent>
              <AnimatedSidebarMenu>
                {items.map(({ href, label, icon: Icon, match }) => {
                  const active = match
                    ? match(currentPath)
                    : currentPath === href;
                  return (
                    <AnimatedSidebarMenuItem key={href}>
                      <AnimatedSidebarMenuButton
                        icon={<Icon className="size-4" />}
                        isActive={active}
                        onSelect={() => go(href)}
                      >
                        {label}
                      </AnimatedSidebarMenuButton>
                    </AnimatedSidebarMenuItem>
                  );
                })}
              </AnimatedSidebarMenu>
            </AnimatedSidebarGroupContent>
          </AnimatedSidebarGroup>
        </AnimatedSidebarContent>

        {user ? (
          <AnimatedSidebarFooter className="gap-3 border-none p-3">
            <DropdownMenu>
              <DropdownMenuTrigger>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center gap-3 overflow-hidden rounded-full p-1 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {user.avatarUrl ? (
                    <img
                      className="size-9 shrink-0 rounded-full object-cover"
                      src={user.avatarUrl}
                      alt=""
                    />
                  ) : (
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                      {initials(user.name)}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 group-data-[state=collapsed]/sidebar:hidden">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {user.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground group-data-[state=collapsed]/sidebar:hidden"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-60">
                <DropdownMenuLabel>
                  <span className="block truncate text-sm font-semibold">
                    {user.name}
                  </span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => go("/dashboard")}>
                  <LayoutDashboard aria-hidden="true" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => go("/profile")}>
                  <UserRound aria-hidden="true" />
                  Profile
                </DropdownMenuItem>
                {user.role === "admin" ? (
                  <DropdownMenuItem onSelect={() => go("/admin")}>
                    <ShieldCheck aria-hidden="true" />
                    Admin console
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem tone="destructive" onSelect={handleLogout}>
                  <LogOut aria-hidden="true" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </AnimatedSidebarFooter>
        ) : null}

        <AnimatedSidebarRail />
      </AnimatedSidebar>

      <AnimatedSidebarInset>
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl">
          <AnimatedSidebarTrigger className="text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <PanelLeft aria-hidden="true" className="size-4" />
          </AnimatedSidebarTrigger>
          <div className="h-5 w-px bg-border" />
          <p className="truncate text-sm font-medium text-foreground">
            {activeItem?.label ?? "Dulak"}
          </p>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Search"
              onClick={() => setPaletteOpen(true)}
              className="press inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm text-muted-foreground transition-colors outline-none hover:border-border-strong hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Search aria-hidden="true" className="size-4 shrink-0" />
              <span className="hidden sm:inline">Search…</span>
              <kbd className="hidden rounded border border-border bg-card px-1.5 py-0.5 font-mono text-xs text-foreground sm:inline">
                ⌘K
              </kbd>
            </button>

            <Tooltip content="Notifications" side="bottom">
              <Button
                variant="secondary"
                size="icon"
                aria-label="Notifications"
                onClick={notify}
                className="rounded-full"
              >
                <Bell className="size-4" />
              </Button>
            </Tooltip>

            <ThemeToggle
              variant="circle"
              start="top-right"
              className="rounded-full border border-border bg-card p-2 text-foreground transition-colors hover:bg-muted"
              iconClassName="size-4"
            />

            {user ? null : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => go("/login")}>
                  Log in
                </Button>
                <Button variant="primary" size="sm" onClick={() => go("/register")}>
                  Register
                </Button>
              </div>
            )}
          </div>
        </header>

        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          shortcut="k"
          recent
          items={paletteItems}
        />

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 sm:py-7">
          {children}
        </main>

        <AnimatedToastStack
          toasts={toasts}
          onDismiss={dismissToast}
          onPause={pause}
          onResume={resume}
          position="bottom-right"
          placement="fixed"
        />
      </AnimatedSidebarInset>
    </AnimatedSidebarProvider>
  );
}
