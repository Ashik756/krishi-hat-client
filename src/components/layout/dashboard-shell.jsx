"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FaHouse,
  FaLeaf,
  FaRightFromBracket,
  FaBars,
  FaAnglesLeft,
  FaAnglesRight,
  FaUser,
  FaXmark,
} from "react-icons/fa6";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { DASHBOARD_MENUS } from "@/constants/dashboard-menu";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { RoleBadge } from "@/components/role-badge";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardAccessContext } from "./dashboard-access";

const ROLE_SECTIONS = ["user", "operator", "admin"];

function isActive(pathname, href) {
  if (ROLE_SECTIONS.some((role) => href === `/dashboard/${role}`)) {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ items, pathname, onNavigate, iconsOnly = false }) {
  return (
    <nav className="flex flex-1 flex-col gap-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={iconsOnly ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "bg-primary-container text-primary"
                : "text-foreground/75 hover:bg-surface-low hover:text-foreground",
              iconsOnly && "justify-center px-0",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!iconsOnly && <span>{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user;
  const role = user?.role || "user";
  const section = pathname.split("/")[2] || "";
  const requiredRole = ROLE_SECTIONS.includes(section) ? section : null;
  const forbidden = !isPending && user && requiredRole && requiredRole !== role;
  const access = useMemo(
    () => ({
      ready: Boolean(user) && !isPending && !forbidden,
      user: user || null,
      role: user ? role : null,
    }),
    [user, isPending, forbidden, role],
  );

  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, user, pathname, router]);

  if (!user) {
    return (
      <DashboardAccessContext.Provider value={access}>
        {/* Keep children mounted so Next.js can validate instant navigation. Their API calls
            stay idle because `ready` is false in this state. */}
        <div className="hidden">{children}</div>
        <div className="flex min-h-screen bg-background" aria-busy="true">
          <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/70 bg-white p-3 md:flex">
            <div className="mb-4 flex h-12 items-center px-1">
              <Logo />
            </div>
            <div className="flex-1 space-y-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full rounded-md" />
              ))}
            </div>
            <Skeleton className="mt-4 h-10 w-full rounded-md" />
          </aside>
          <div className="flex min-h-screen min-w-0 flex-1 flex-col">
            <header className="flex h-16 items-center justify-between gap-3 border-b border-border/70 bg-white/95 px-4 sm:px-6">
              <Skeleton className="h-4 w-40 max-w-[45%]" />
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-20 rounded-md" />
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="hidden space-y-1.5 sm:block">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-4 w-14 rounded-full" />
                </div>
              </div>
            </header>
            <main className="flex-1 p-4 sm:p-6 lg:p-8">
              <p className="sr-only">{isPending ? "Loading dashboard" : "Redirecting to login"}</p>
              <Skeleton className="h-8 w-56 max-w-full" />
              <Skeleton className="mt-2 h-4 w-80 max-w-full" />
              <div className="mt-6 grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-32 w-full rounded-lg" />
                ))}
              </div>
              <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
                <Skeleton className="h-80 w-full rounded-lg lg:col-span-2" />
                <Skeleton className="h-80 w-full rounded-lg" />
              </div>
            </main>
          </div>
        </div>
      </DashboardAccessContext.Provider>
    );
  }

  const items = [
    ...(DASHBOARD_MENUS[role] || DASHBOARD_MENUS.user),
    { label: "Profile", href: "/dashboard/profile", icon: FaUser },
  ];
  const activeItem = items.find((item) => isActive(pathname, item.href));

  async function handleLogout() {
    await authClient.signOut();
    toast.success("Logged out");
    router.push("/");
    router.refresh();
  }

  return (
    <DashboardAccessContext.Provider value={access}>
      <div className="flex min-h-screen bg-background">
        {/* Desktop sidebar */}
        <aside
          className={cn(
            "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border/70 bg-white p-3 transition-all duration-200 md:flex",
            collapsed ? "w-[68px]" : "w-64",
          )}
        >
          <div className="mb-4 flex h-12 items-center justify-between gap-2 px-1">
            {!collapsed && <Logo />}
            {collapsed && (
              <Link href="/" className="mx-auto text-primary" aria-label="KrishiHaat home">
                <FaLeaf className="h-6 w-6" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label="Toggle sidebar"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-surface-low"
            >
              {collapsed ? <FaAnglesRight className="h-4 w-4" /> : <FaAnglesLeft className="h-4 w-4" />}
            </button>
          </div>

          <NavLinks items={items} pathname={pathname} iconsOnly={collapsed} />

          <div className="mt-4 border-t border-border/70 pt-3">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className={cn("w-full text-muted-foreground", collapsed ? "px-0" : "justify-start")}
              title={collapsed ? "Log Out" : undefined}
            >
              <FaRightFromBracket className="h-4 w-4" />
              {!collapsed && "Log Out"}
            </Button>
          </div>
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 flex h-full w-64 flex-col bg-white p-3 shadow-card">
              <div className="mb-4 flex h-12 items-center justify-between px-1">
                <Logo />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md hover:bg-surface-low"
                >
                  <FaXmark className="h-4 w-4" />
                </button>
              </div>
              <NavLinks
                items={items}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
              />
              <div className="mt-4 border-t border-border/70 pt-3">
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="w-full justify-start text-muted-foreground"
                >
                  <FaRightFromBracket className="h-4 w-4" />
                  Log Out
                </Button>
              </div>
            </aside>
          </div>
        )}

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border/70 bg-white/95 px-4 backdrop-blur sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setMobileOpen(true)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md hover:bg-surface-low md:hidden"
              >
                <FaBars className="h-5 w-5" />
              </button>
              <p className="hidden truncate text-sm text-muted-foreground sm:block">
                {role.charAt(0).toUpperCase() + role.slice(1)} Dashboard
                {activeItem ? ` / ${activeItem.label}` : ""}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-semibold text-foreground hover:bg-surface-low"
              >
                <FaHouse className="h-4 w-4" />
                <span className="hidden sm:inline">Home</span>
              </Link>
              <div className="flex items-center gap-2">
                <UserAvatar user={user} />
                <div className="hidden text-right leading-tight sm:block">
                  <p className="max-w-32 truncate text-sm font-bold">{user.name}</p>
                  <RoleBadge role={role} />
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            {role === "operator" && !user.isVerified && !forbidden && (
              <div className="mb-5 rounded-md border border-accent/50 bg-accent-container px-4 py-3 text-sm font-semibold text-on-accent-container">
                Your account is waiting for admin verification. You can create batches after you
                are verified.
              </div>
            )}
            {forbidden && (
              <div className="mx-auto mt-10 max-w-md rounded-lg border border-border bg-white p-8 text-center shadow-card">
                <h1 className="text-3xl font-bold">403 Forbidden</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  This area is only for {requiredRole} accounts.
                </p>
                <Link href={`/dashboard/${role}`} className="mt-5 inline-block">
                  <Button>Go to my dashboard</Button>
                </Link>
              </div>
            )}
            <div className={forbidden ? "hidden" : undefined}>{children}</div>
          </main>
        </div>
      </div>
    </DashboardAccessContext.Provider>
  );
}
