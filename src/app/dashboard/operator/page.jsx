"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaBoxOpen,
  FaLeaf,
  FaPlus,
  FaSackDollar,
  FaWeightHanging,
} from "react-icons/fa6";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { DashboardHeader } from "@/components/dashboard/page-header";
import { StatCard, StatCardsSkeleton } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { useDashboardAccess } from "@/components/layout/dashboard-access";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function OperatorOverviewSkeleton() {
  return (
    <div className="space-y-6">
      <StatCardsSkeleton />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
        <div className="space-y-4 rounded-lg border border-border/70 bg-white p-6 shadow-card">
          <Skeleton className="h-6 w-52" />
          <Skeleton className="h-4 w-64" />
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center gap-4 pt-4">
              <Skeleton className="h-14 w-14 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
              <Skeleton className="h-10 w-24" />
            </div>
          ))}
        </div>
        <div className="space-y-4 rounded-lg border border-border/70 bg-white p-6 shadow-card">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-44" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 pt-4">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3.5 w-40" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function OperatorOverviewPage() {
  const { ready } = useDashboardAccess();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    apiFetch("/api/operator/stats")
      .then((data) => {
        if (cancelled) return;
        setStats(data);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Could not load operator analytics");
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

  const subtitle = [user?.district ? `${user.district} District` : "", "Monitor upcoming harvest quotas, kg sold, and pre-order payouts."]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="space-y-6">
      <DashboardHeader
        title={`${user?.farmName || "Farm"} Overview`}
        subtitle={subtitle}
        action={
          <Link
            href="/dashboard/operator/add-batch"
            className={buttonVariants({ className: "w-full sm:w-auto" })}
          >
            <FaPlus className="h-3.5 w-3.5" />
            Add Harvest Batch
          </Link>
        }
      />

      {loading ? (
        <OperatorOverviewSkeleton />
      ) : error && !stats ? (
        <div className="rounded-lg border border-border/70 bg-white shadow-card">
          <EmptyState
            icon={FaBoxOpen}
            title="Unable to load your overview"
            description={error}
            action={<Button onClick={retry}>Try Again</Button>}
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={FaBoxOpen}
              tone="green"
              label="Total Batches"
              value={formatNumber(stats.totalBatches)}
              hint={`${formatNumber(stats.totalKg)} kg listed across all batches`}
            />
            <StatCard
              icon={FaLeaf}
              tone="blue"
              label="Open Batches"
              value={formatNumber(stats.openBatches)}
              hint="Accepting pre-orders now"
            />
            <StatCard
              icon={FaWeightHanging}
              tone="amber"
              label="Kg Sold"
              value={`${formatNumber(stats.totalKgSold)} kg`}
              hint={`${formatNumber(stats.paidOrders)} paid buyer orders`}
            />
            <StatCard
              icon={FaSackDollar}
              tone="green"
              label="Revenue"
              value={formatTaka(stats.revenue)}
              hint={`Sum of ${formatNumber(stats.validPayments)} valid online payment${stats.validPayments === 1 ? "" : "s"}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
            <section className="rounded-lg border border-border/70 bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold leading-tight">Active Harvest Batches</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Pre-order progress across your open orchards
                  </p>
                </div>
                <Link
                  href="/dashboard/operator/my-batches"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                >
                  Manage All
                  <FaArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {stats.recentBatches.length === 0 ? (
                <EmptyState
                  icon={FaBoxOpen}
                  title="No active harvest batches"
                  description="Publish an upcoming harvest so buyers can start pre-ordering."
                  action={
                    <Link href="/dashboard/operator/add-batch" className={buttonVariants()}>
                      <FaPlus className="h-3.5 w-3.5" />
                      Add Harvest Batch
                    </Link>
                  }
                  className="py-10"
                />
              ) : (
                <div className="mt-4 space-y-1">
                  {stats.recentBatches.map((batch) => {
                    const totalKg = Number(batch.totalKg) || 0;
                    const availableKg = Number(batch.availableKg) || 0;
                    const soldKg = Math.max(0, totalKg - availableKg);
                    const soldPercent = totalKg > 0 ? Math.min(100, (soldKg / totalKg) * 100) : 0;
                    return (
                      <Link
                        key={batch._id}
                        href={`/dashboard/operator/my-batches/${batch._id}`}
                        className="-mx-2 flex flex-col gap-3 rounded-md px-2 py-3.5 transition-colors hover:bg-surface-low/70 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-low">
                            {batch.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={batch.image}
                                alt={batch.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <FaLeaf className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <StatusBadge status={batch.status} />
                              <span className="text-xs text-muted-foreground">
                                Harvests {formatDate(batch.harvestDate)}
                              </span>
                            </div>
                            <p className="mt-1 truncate font-bold">{batch.title}</p>
                            <div className="mt-2 flex items-center gap-3">
                              <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-container">
                                <div
                                  className="h-full rounded-full bg-primary transition-[width] duration-300"
                                  style={{ width: `${soldPercent}%` }}
                                />
                              </div>
                              <span className="shrink-0 text-[11px] font-semibold tabular-nums text-muted-foreground">
                                {formatNumber(soldKg)} / {formatNumber(totalKg)} kg sold
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 pl-[68px] text-left sm:pl-0 sm:text-right">
                          <p className="font-display text-lg font-bold tabular-nums">
                            {formatTaka(batch.pricePerKg)}
                            <span className="font-sans text-xs font-semibold text-muted-foreground">
                              {" "}
                              / kg
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {batch.cropName} · {batch.district}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-lg border border-border/70 bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold leading-tight">Latest Orders</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">Recent buyer pre-orders</p>
                </div>
                <Link
                  href="/dashboard/operator/my-batches"
                  className="text-sm font-bold text-primary hover:underline"
                >
                  View All
                </Link>
              </div>

              {stats.recentOrders.length === 0 ? (
                <EmptyState
                  icon={FaLeaf}
                  title="No orders yet"
                  description="Buyer pre-orders for your harvest batches will appear here."
                  className="py-10"
                />
              ) : (
                <div className="mt-2 divide-y divide-border/60">
                  {stats.recentOrders.map((order) => (
                    <Link
                      key={order._id}
                      href={`/dashboard/operator/my-batches/${order.batchId}`}
                      className="-mx-2 flex items-start justify-between gap-3 rounded-md px-2 py-3.5 transition-colors hover:bg-surface-low/70"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold">{order.buyerName || "Buyer"}</p>
                        <p
                          className="mt-0.5 truncate text-xs text-muted-foreground"
                          title={order.batchTitle}
                        >
                          {formatNumber(order.quantityKg)} kg · {order.deliveryDistrict} ·{" "}
                          <span className="font-mono">#{order.tranId}</span>
                        </p>
                      </div>
                      <StatusBadge status={order.status} className="mt-0.5 shrink-0" />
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
