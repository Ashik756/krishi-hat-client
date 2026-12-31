"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaBoxOpen,
  FaCircleCheck,
  FaSackDollar,
  FaTractor,
  FaUserShield,
  FaUsers,
} from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import { formatTaka } from "@/lib/format";
import { DashboardHeader } from "@/components/dashboard/page-header";
import { StatCard, StatCardsSkeleton } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { AdminRevenueChart } from "@/components/dashboard/admin-revenue-chart";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardAccess } from "@/components/layout/dashboard-access";

function AdminOverviewSkeleton() {
  return (
    <div className="space-y-6">
      <StatCardsSkeleton />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="space-y-4 rounded-lg border border-border/70 bg-white p-6 shadow-card">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-72" />
          <Skeleton className="mt-4 h-72 w-full rounded-md" />
        </div>
        <div className="space-y-4 rounded-lg border border-border/70 bg-white p-6 shadow-card">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-4 w-48" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 pt-4">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3.5 w-28" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  const { ready } = useDashboardAccess();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    apiFetch("/api/admin/stats")
      .then((data) => {
        if (cancelled) return;
        setStats(data);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Could not load platform analytics");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey, ready]);

  function retry() {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  const pendingCount = stats?.pendingOperators || 0;

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Platform Overview"
        subtitle="Monitor nationwide farmer cooperatives, active harvest batches, and settled BDT revenue."
        action={
          <Link
            href="/dashboard/admin/users"
            className={buttonVariants({ className: "w-full sm:w-auto" })}
          >
            <FaUserShield className="h-3.5 w-3.5" />
            {pendingCount > 0
              ? `Review ${pendingCount} Pending Operator${pendingCount === 1 ? "" : "s"}`
              : "Manage Users"}
          </Link>
        }
      />

      {loading ? (
        <AdminOverviewSkeleton />
      ) : error && !stats ? (
        <div className="rounded-lg border border-border/70 bg-white shadow-card">
          <EmptyState
            icon={FaUserShield}
            title="Unable to load platform analytics"
            description={error}
            action={<Button onClick={retry}>Try Again</Button>}
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={FaUsers}
              tone="green"
              label="Total Users"
              value={stats.totalUsers}
              hint={`${stats.totalBuyers} buyers · ${stats.totalOperators} operators`}
            />
            <StatCard
              icon={FaTractor}
              tone="amber"
              label="Operators"
              value={stats.totalOperators}
              badge={
                stats.pendingOperators > 0 ? (
                  <span className="inline-flex rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
                    {stats.pendingOperators} Pending
                  </span>
                ) : null
              }
              hint={`${stats.verifiedOperators} verified farmer group${stats.verifiedOperators === 1 ? "" : "s"}`}
            />
            <StatCard
              icon={FaBoxOpen}
              tone="blue"
              label="Total Batches"
              value={stats.totalBatches}
              hint={`${stats.openBatches} open · ${Math.max(0, stats.totalBatches - stats.openBatches)} completed or closed`}
            />
            <StatCard
              icon={FaSackDollar}
              tone="green"
              label="Platform Revenue"
              value={formatTaka(stats.totalRevenue)}
              valueClassName="text-primary"
              hint={`${stats.validPayments} valid settled pre-order${stats.validPayments === 1 ? "" : "s"}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <section className="rounded-lg border border-border/70 bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold leading-tight">Revenue by Crop Category</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Seasonal BDT pre-order volume across all 6 crop categories
                  </p>
                </div>
                <span className="inline-flex items-center rounded-full bg-primary-container px-3 py-1 text-xs font-bold text-on-primary-container">
                  Total: {formatTaka(stats.totalRevenue)}
                </span>
              </div>
              <div className="mt-5">
                <AdminRevenueChart data={stats.revenueByCategory} />
              </div>
            </section>

            <section className="rounded-lg border border-border/70 bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold leading-tight">Pending Operators</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Awaiting cooperative approval
                  </p>
                </div>
                <Link
                  href="/dashboard/admin/users"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                >
                  View All
                  <FaArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {stats.pendingOperatorList.length === 0 ? (
                <EmptyState
                  icon={FaCircleCheck}
                  title="All caught up"
                  description="No operator accounts are waiting for verification right now."
                  className="py-10"
                />
              ) : (
                <div className="mt-2 divide-y divide-border/60">
                  {stats.pendingOperatorList.map((op) => (
                    <Link
                      key={op._id}
                      href="/dashboard/admin/users"
                      className="-mx-2 flex items-start justify-between gap-3 rounded-md px-2 py-3.5 transition-colors hover:bg-surface-low/70"
                    >
                      <div className="min-w-0">
                        <p className="font-bold leading-snug">{op.farmName || op.name}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {op.name}
                          {op.district ? ` · ${op.district}` : ""}
                        </p>
                      </div>
                      <span className="mt-0.5 inline-flex shrink-0 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
                        Pending
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
