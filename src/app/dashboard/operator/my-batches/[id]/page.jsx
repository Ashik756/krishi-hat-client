"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FaArrowLeft,
  FaBoxOpen,
  FaCartShopping,
  FaSackDollar,
  FaTruck,
  FaWeightHanging,
} from "react-icons/fa6";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardAccess } from "@/components/layout/dashboard-access";

function SummaryCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-border/70 bg-white p-4 shadow-card">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" />
        <p className="text-xs font-bold uppercase tracking-wide">{label}</p>
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

export default function BatchOrdersPage() {
  const { ready } = useDashboardAccess();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready || !id) return;
    let cancelled = false;
    apiFetch(`/api/batches/${id}/orders`)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (cancelled) return;
        const message = err.message || "Could not load batch orders";
        setError(message);
        toast.error(message);
      });
    return () => {
      cancelled = true;
    };
  }, [id, ready]);

  if (!data && !error) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-36 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-border bg-white p-8 text-center shadow-card">
        <FaBoxOpen className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-4 text-2xl font-bold">Unable to open batch</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error || "Batch not found"}</p>
        <Link href="/dashboard/operator/my-batches" className="mt-5 inline-block">
          <Button variant="outline">
            <FaArrowLeft className="h-3.5 w-3.5" />
            Back to My Batches
          </Button>
        </Link>
      </div>
    );
  }

  const { batch, orders, summary } = data;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/operator/my-batches"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <FaArrowLeft className="h-3.5 w-3.5" />
        Back to My Batches
      </Link>

      <div className="rounded-lg border border-border/70 bg-white p-5 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-low">
            {batch.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={batch.image} alt={batch.title} className="h-full w-full object-cover" />
            ) : (
              <FaBoxOpen className="h-8 w-8 text-primary" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold sm:text-3xl">{batch.title}</h1>
              <StatusBadge status={batch.status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {batch.cropName} · Harvest {formatDate(batch.harvestDate)} · {batch.district}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatTaka(batch.pricePerKg)} / kg · Min order {formatNumber(batch.minOrderKg)} kg
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard icon={FaCartShopping} label="Total Orders" value={formatNumber(summary.totalOrders)} />
        <SummaryCard icon={FaWeightHanging} label="Total Kg Sold" value={`${formatNumber(summary.totalKgSold)} kg`} />
        <SummaryCard icon={FaBoxOpen} label="Kg Left" value={`${formatNumber(summary.kgLeft)} kg`} />
        <SummaryCard icon={FaSackDollar} label="Revenue" value={formatTaka(summary.revenue)} />
      </div>

      <div className="overflow-hidden rounded-lg border border-border/70 bg-white shadow-card">
        <div className="border-b border-border/70 px-5 py-4">
          <h2 className="text-xl font-bold">Buyer Orders</h2>
          <p className="text-sm text-muted-foreground">
            Orders placed by buyers for this batch.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <FaTruck className="h-10 w-10 text-primary" />
            <h3 className="text-lg font-bold">No orders yet</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              When buyers pre-order from this batch, their details will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-border/70 bg-surface-low text-xs font-bold text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Buyer</th>
                  <th className="px-5 py-3">Delivery</th>
                  <th className="px-5 py-3">Quantity</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Order Status</th>
                  <th className="px-5 py-3">Payment</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-b border-border/50 align-top last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-bold">{order.buyerName || "—"}</p>
                      <p className="text-xs text-muted-foreground">{order.buyerPhone || "—"}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-semibold">{order.deliveryDistrict || "—"}</p>
                      <p className="max-w-56 text-xs text-muted-foreground">
                        {order.deliveryAddress || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-3 tabular-nums">{formatNumber(order.quantityKg)} kg</td>
                    <td className="px-5 py-3 tabular-nums">{formatTaka(order.totalAmount)}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
