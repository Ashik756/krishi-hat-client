"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaBoxOpen,
  FaCartShopping,
  FaCreditCard,
  FaLeaf,
  FaListCheck,
  FaTruckFast,
  FaWeightHanging,
} from "react-icons/fa6";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { useDashboardAccess } from "@/components/layout/dashboard-access";
import { DashboardHeader } from "@/components/dashboard/page-header";
import { StatCard, StatCardsSkeleton } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const ACTIVE_STATUSES = ["confirmed", "dispatched"];

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <StatCardsSkeleton />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="space-y-4 rounded-lg border border-border/70 bg-white p-6 shadow-card">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-4 w-64" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 pt-3">
              <Skeleton className="h-14 w-14 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3.5 w-1/2" />
              </div>
              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </div>
        <div className="space-y-4 rounded-lg border border-border/70 bg-white p-6 shadow-card">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-48" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 pt-3">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <Skeleton className="h-8 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function BuyerOverviewPage() {
  const { ready } = useDashboardAccess();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    Promise.all([
      apiFetch("/api/orders/my/stats"),
      apiFetch("/api/orders/my"),
      apiFetch("/api/payments/my"),
    ])
      .then(([stats, orders, payments]) => {
        if (cancelled) return;
        setData({ stats, orders, payments });
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Could not load your dashboard");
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

  const firstName = (user?.name || "there").split(" ")[0];

  return (
    <div className="space-y-6">
      <DashboardHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Track your upcoming farm-to-home harvest pre-orders, kg totals, and seasonal payments."
        action={
          <Link href="/batches" className={buttonVariants({ className: "w-full sm:w-auto" })}>
            <FaCartShopping className="h-3.5 w-3.5" />
            Pre-order Harvest
          </Link>
        }
      />

      {loading ? (
        <OverviewSkeleton />
      ) : error && !data ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-border/70 bg-white px-6 py-16 text-center shadow-card">
          <FaBoxOpen className="h-10 w-10 text-primary" />
          <h2 className="text-xl font-bold">Unable to load your overview</h2>
          <p className="max-w-sm text-sm text-muted-foreground">{error}</p>
          <Button onClick={retry} className="mt-2">
            Try Again
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={FaListCheck}
              tone="green"
              label="Total Orders"
              value={formatNumber(data.stats.totalOrders)}
              hint={`${formatNumber(data.stats.paidOrders)} paid pre-orders placed`}
            />
            <StatCard
              icon={FaTruckFast}
              tone="blue"
              label="Active Orders"
              value={formatNumber(data.stats.activeOrders)}
              hint={`${data.stats.confirmedOrders} confirmed, ${data.stats.dispatchedOrders} dispatched`}
            />
            <StatCard
              icon={FaWeightHanging}
              tone="amber"
              label="Total Kg Purchased"
              value={`${formatNumber(data.stats.totalKgPurchased)} kg`}
              hint="From confirmed paid pre-orders"
            />
            <StatCard
              icon={FaCreditCard}
              tone="green"
              label="Total Spent"
              value={formatTaka(data.stats.totalSpent)}
              hint={
                data.stats.refundPending > 0
                  ? `${data.stats.refundPending} refund pending`
                  : "All online BDT pre-orders"
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <section className="rounded-lg border border-border/70 bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold leading-tight">Active Pre-orders</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Upcoming harvests reserved in your name
                  </p>
                </div>
                <Link
                  href="/dashboard/user/orders"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                >
                  View All Orders
                  <FaArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {data.orders.filter((order) => ACTIVE_STATUSES.includes(order.status)).length ===
              0 ? (
                <EmptyState
                  icon={FaLeaf}
                  title="No active pre-orders"
                  description="Reserve this season's harvest from a verified farmer group and track it here."
                  action={
                    <Link href="/batches" className={buttonVariants({ variant: "outline" })}>
                      Browse Harvests
                    </Link>
                  }
                  className="py-10"
                />
              ) : (
                <div className="mt-3 divide-y divide-border/60">
                  {data.orders
                    .filter((order) => ACTIVE_STATUSES.includes(order.status))
                    .slice(0, 4)
                    .map((order) => (
                      <div
                        key={order._id}
                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-low">
                            {order.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={order.image}
                                alt={order.batchTitle}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <FaLeaf className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="max-w-40 truncate font-mono text-[11px] font-semibold text-muted-foreground"
                                title={order.tranId}
                              >
                                #{order.tranId}
                              </span>
                              <StatusBadge status={order.status} />
                            </div>
                            <p className="mt-1 truncate font-bold">{order.batchTitle}</p>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {formatNumber(order.quantityKg)} kg · Harvests{" "}
                              {formatDate(order.harvestDate)} · {order.farmName}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-4 pl-[68px] sm:flex-col sm:items-end sm:gap-1 sm:pl-0">
                          <p className="font-display text-lg font-bold tabular-nums">
                            {formatTaka(order.totalAmount)}
                          </p>
                          <Link
                            href={`/batches/${order.batchId}`}
                            className="text-xs font-bold text-primary hover:underline"
                          >
                            View Batch
                          </Link>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </section>

            <section className="rounded-lg border border-border/70 bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold leading-tight">Recent Payments</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Latest online transactions
                  </p>
                </div>
                <Link
                  href="/dashboard/user/payments"
                  className="text-sm font-bold text-primary hover:underline"
                >
                  See All
                </Link>
              </div>

              {data.payments.length === 0 ? (
                <EmptyState
                  icon={FaCreditCard}
                  title="No payments yet"
                  description="Payment records will appear here after you check out."
                  className="py-10"
                />
              ) : (
                <div className="mt-3 divide-y divide-border/60">
                  {data.payments.slice(0, 4).map((payment) => (
                    <div
                      key={payment._id}
                      className="flex items-start justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0">
                        <p
                          className="truncate font-mono text-xs font-semibold text-foreground"
                          title={payment.tranId}
                        >
                          {payment.tranId}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatDate(payment.createdAt)} · {payment.cardType || "SSLCommerz"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-display text-lg font-bold leading-tight tabular-nums">
                          {formatTaka(payment.amount)}
                        </p>
                        <StatusBadge
                          status={payment.status}
                          label={payment.status}
                          className="mt-1"
                        />
                      </div>
                    </div>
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
