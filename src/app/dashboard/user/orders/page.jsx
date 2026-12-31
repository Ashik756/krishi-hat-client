"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaBoxOpen,
  FaCartShopping,
  FaLeaf,
  FaMagnifyingGlass,
  FaXmark,
} from "react-icons/fa6";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { DashboardHeader } from "@/components/dashboard/page-header";
import { FilterTabs } from "@/components/dashboard/filter-tabs";
import { EmptyState } from "@/components/dashboard/empty-state";
import { useDashboardAccess } from "@/components/layout/dashboard-access";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Dispatched", value: "dispatched" },
  { label: "Delivered", value: "delivered" },
  { label: "Pending", value: "pending" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Failed", value: "failed" },
];

const PAYMENT_LABELS = {
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund Pending",
};

function OrderThumb({ order }) {
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-low">
      {order.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={order.image} alt={order.batchTitle} className="h-full w-full object-cover" />
      ) : (
        <FaLeaf className="h-5 w-5 text-primary" />
      )}
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div className="rounded-lg border border-border/70 bg-white p-6 shadow-card">
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-14 w-14 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3.5 w-1/3" />
            </div>
            <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
            <Skeleton className="hidden h-6 w-16 rounded-full sm:block" />
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BuyerOrdersPage() {
  const { ready } = useDashboardAccess();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    apiFetch("/api/orders/my")
      .then((data) => {
        if (cancelled) return;
        setOrders(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Failed to load your orders");
        toast.error(err.message || "Failed to load your orders");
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

  const query = search.trim().toLowerCase();
  const filtered = orders.filter((order) => {
    if (statusFilter !== "all" && order.status !== statusFilter) return false;
    if (!query) return true;
    return [order.tranId, order.batchTitle, order.cropName, order.farmName, order.operatorName]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  const filterOptions = STATUS_FILTERS.map((filter) => ({
    ...filter,
    count:
      filter.value === "all"
        ? orders.length
        : orders.filter((order) => order.status === filter.value).length,
  }));

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="My Orders"
        subtitle="Filter by harvest fulfillment status and track every pre-order from farm pick to doorstep delivery."
        action={
          <Link href="/batches" className={buttonVariants({ className: "w-full sm:w-auto" })}>
            <FaCartShopping className="h-3.5 w-3.5" />
            New Pre-order
          </Link>
        }
      />

      <div className="rounded-lg border border-border/70 bg-white p-4 shadow-card">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <FilterTabs
            options={filterOptions}
            value={statusFilter}
            onChange={setStatusFilter}
            className="order-2 xl:order-1"
          />
          <div className="relative order-1 xl:order-2 xl:w-72">
            <FaMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID or crop..."
              aria-label="Search orders"
              className="h-10 w-full rounded-md border border-input bg-white pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <OrdersSkeleton />
      ) : error && orders.length === 0 ? (
        <div className="rounded-lg border border-border/70 bg-white shadow-card">
          <EmptyState
            icon={FaBoxOpen}
            title="Unable to load your orders"
            description={error}
            action={<Button onClick={retry}>Try Again</Button>}
          />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-lg border border-border/70 bg-white shadow-card">
          <EmptyState
            icon={FaLeaf}
            title="No pre-orders yet"
            description="Browse this season's harvest batches and reserve fresh produce straight from verified farmer groups."
            action={
              <Link href="/batches" className={buttonVariants()}>
                Browse Harvests
              </Link>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-border/70 bg-white shadow-card">
          <EmptyState
            icon={FaMagnifyingGlass}
            title="No orders match these filters"
            description="Try a different status or clear your search to see all of your pre-orders."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setStatusFilter("all");
                  setSearch("");
                }}
              >
                <FaXmark className="h-3.5 w-3.5" />
                Clear Filters
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-lg border border-border/70 bg-white shadow-card md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-border/70 bg-surface-low text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-5 py-3.5">Harvest Batch</th>
                    <th className="px-5 py-3.5">Harvest Date</th>
                    <th className="px-5 py-3.5">Qty &amp; Total</th>
                    <th className="px-5 py-3.5">Order Status</th>
                    <th className="px-5 py-3.5">Payment</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((order) => (
                    <tr key={order._id} className="border-b border-border/50 align-middle last:border-0">
                      <td className="px-5 py-4">
                        <p className="break-all font-mono text-xs font-semibold text-foreground">
                          {order.tranId}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <OrderThumb order={order} />
                          <div className="min-w-0">
                            <p className="font-bold leading-snug">{order.batchTitle}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {order.farmName || "Farmer Group"} · {order.cropName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                        {formatDate(order.harvestDate)}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-display text-base font-bold tabular-nums">
                          {formatTaka(order.totalAmount)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                          {formatNumber(order.quantityKg)} kg ({formatTaka(order.pricePerKg)}/kg)
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge
                          status={order.paymentStatus}
                          label={PAYMENT_LABELS[order.paymentStatus] || order.paymentStatus}
                        />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/batches/${order.batchId}`}
                          className="text-sm font-bold text-primary hover:underline"
                        >
                          View Batch
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-4 md:hidden">
            {filtered.map((order) => (
              <article
                key={order._id}
                className="rounded-lg border border-border/70 bg-white p-4 shadow-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="break-all font-mono text-[11px] font-semibold text-muted-foreground">
                    #{order.tranId}
                  </p>
                  <p className="shrink-0 text-xs text-muted-foreground">
                    Ordered {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="mt-3 flex items-start gap-3">
                  <OrderThumb order={order} />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-snug">{order.batchTitle}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {order.farmName || "Farmer Group"} · {order.cropName}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Harvest: {formatDate(order.harvestDate)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusBadge status={order.status} />
                  <StatusBadge
                    status={order.paymentStatus}
                    label={PAYMENT_LABELS[order.paymentStatus] || order.paymentStatus}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                  <p className="text-sm">
                    <span className="font-display text-base font-bold tabular-nums">
                      {formatTaka(order.totalAmount)}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {" "}
                      · {formatNumber(order.quantityKg)} kg ({formatTaka(order.pricePerKg)}/kg)
                    </span>
                  </p>
                  <Link
                    href={`/batches/${order.batchId}`}
                    className={cn("shrink-0 text-sm font-bold text-primary hover:underline")}
                  >
                    View Batch
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
