"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaBagShopping,
  FaCircleCheck,
  FaCreditCard,
  FaMagnifyingGlass,
  FaReceipt,
  FaRotateLeft,
  FaXmark,
} from "react-icons/fa6";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka, formatTime } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { DashboardHeader } from "@/components/dashboard/page-header";
import { StatCard, StatCardsSkeleton } from "@/components/dashboard/stat-card";
import { FilterTabs } from "@/components/dashboard/filter-tabs";
import { EmptyState } from "@/components/dashboard/empty-state";
import { useDashboardAccess } from "@/components/layout/dashboard-access";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Valid", value: "VALID" },
  { label: "Failed", value: "FAILED" },
  { label: "Cancelled", value: "CANCELLED" },
];

function PaymentsSkeleton() {
  return (
    <div className="space-y-6">
      <StatCardsSkeleton count={3} />
      <div className="rounded-lg border border-border/70 bg-white p-6 shadow-card">
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="hidden h-4 w-28 sm:block" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function BuyerPaymentsPage() {
  const { ready } = useDashboardAccess();
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    Promise.all([apiFetch("/api/payments/my"), apiFetch("/api/orders/my")])
      .then(([paymentList, orderList]) => {
        if (cancelled) return;
        setPayments(Array.isArray(paymentList) ? paymentList : []);
        setOrders(Array.isArray(orderList) ? orderList : []);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Failed to load payment history");
        toast.error(err.message || "Failed to load payment history");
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

  const orderById = new Map(orders.map((order) => [String(order._id), order]));
  const orderByTran = new Map(orders.map((order) => [order.tranId, order]));

  function orderFor(payment) {
    return orderById.get(String(payment.orderId)) || orderByTran.get(payment.tranId) || null;
  }

  const validPayments = payments
    .filter((payment) => payment.status === "VALID")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const totalPaid = validPayments.reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
  const lastPayment = validPayments[0] || null;

  const refundPendingOrders = orders.filter((order) => order.paymentStatus === "refund_pending");
  const refundPendingAmount = refundPendingOrders.reduce(
    (sum, order) => sum + (Number(order.totalAmount) || 0),
    0,
  );

  const query = search.trim().toLowerCase();
  const filtered = payments.filter((payment) => {
    if (statusFilter !== "all" && payment.status !== statusFilter) return false;
    if (!query) return true;
    const order = orderFor(payment);
    return [
      payment.tranId,
      payment.cropName,
      payment.cardType,
      payment.status,
      order?.batchTitle,
      order?.farmName,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  const filterOptions = STATUS_FILTERS.map((filter) => ({
    ...filter,
    count:
      filter.value === "all"
        ? payments.length
        : payments.filter((payment) => payment.status === filter.value).length,
  }));

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Payment History"
        subtitle="Complete record of your online BDT pre-order payments, pending settlements, and automatic refunds."
        action={
          <Link
            href="/dashboard/user/orders"
            className={buttonVariants({ variant: "outline", className: "w-full sm:w-auto" })}
          >
            <FaBagShopping className="h-3.5 w-3.5" />
            View My Orders
          </Link>
        }
      />

      {loading ? (
        <PaymentsSkeleton />
      ) : error && payments.length === 0 ? (
        <div className="rounded-lg border border-border/70 bg-white shadow-card">
          <EmptyState
            icon={FaCreditCard}
            title="Unable to load payment history"
            description={error}
            action={<Button onClick={retry}>Try Again</Button>}
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <StatCard
              icon={FaCircleCheck}
              tone="green"
              label="Total Paid"
              value={formatTaka(totalPaid)}
              valueClassName="text-primary"
              hint={`${validPayments.length} settled transaction${validPayments.length === 1 ? "" : "s"}`}
            />
            <StatCard
              icon={FaRotateLeft}
              tone="amber"
              label="Refunds Pending"
              value={formatTaka(refundPendingAmount)}
              valueClassName="text-[#9A3412]"
              hint={
                refundPendingOrders.length > 0
                  ? `${refundPendingOrders.length} sold-out batch refund in progress`
                  : "No refunds in progress"
              }
            />
            <StatCard
              icon={FaCreditCard}
              tone="green"
              label="Last Payment"
              value={lastPayment ? formatDate(lastPayment.createdAt) : "—"}
              valueClassName="text-2xl sm:text-3xl"
              hint={
                lastPayment
                  ? `${formatTaka(lastPayment.amount)} via ${lastPayment.cardType || "SSLCommerz"}`
                  : "No settled payments yet"
              }
            />
          </div>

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
                  placeholder="Search TXN ID or crop..."
                  aria-label="Search payments"
                  className="h-10 w-full rounded-md border border-input bg-white pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
          </div>

          {payments.length === 0 ? (
            <div className="rounded-lg border border-border/70 bg-white shadow-card">
              <EmptyState
                icon={FaReceipt}
                title="No payments yet"
                description="Once you complete a pre-order payment through SSLCommerz, every transaction will be listed here."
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
                title="No payments match these filters"
                description="Try a different status or clear the search to see your full payment history."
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
                        <th className="px-5 py-3.5">Transaction ID</th>
                        <th className="px-5 py-3.5">Date &amp; Time</th>
                        <th className="px-5 py-3.5">Order &amp; Harvest Batch</th>
                        <th className="px-5 py-3.5">Method</th>
                        <th className="px-5 py-3.5 text-right">Amount</th>
                        <th className="px-5 py-3.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((payment) => {
                        const order = orderFor(payment);
                        return (
                          <tr
                            key={payment._id}
                            className="border-b border-border/50 align-middle last:border-0"
                          >
                            <td className="px-5 py-4">
                              <p className="break-all font-mono text-xs font-semibold text-foreground">
                                {payment.tranId}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">
                              <p className="font-semibold text-foreground">
                                {formatDate(payment.createdAt)}
                              </p>
                              <p className="mt-0.5">{formatTime(payment.createdAt)}</p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-bold leading-snug">
                                {order?.batchTitle || payment.cropName || "Harvest pre-order"}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {payment.cropName}
                                {order ? ` · ${formatNumber(order.quantityKg)} kg` : ""}
                              </p>
                            </td>
                            <td className="px-5 py-4 text-muted-foreground">
                              {payment.cardType || "—"}
                            </td>
                            <td className="px-5 py-4 text-right">
                              <span className="font-display text-base font-bold tabular-nums">
                                {formatTaka(payment.amount)}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-center">
                              <StatusBadge status={payment.status} label={payment.status} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile cards */}
              <div className="space-y-4 md:hidden">
                {filtered.map((payment) => {
                  const order = orderFor(payment);
                  return (
                    <article
                      key={payment._id}
                      className="rounded-lg border border-border/70 bg-white p-4 shadow-card"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="break-all font-mono text-[11px] font-semibold text-muted-foreground">
                          {payment.tranId}
                        </p>
                        <StatusBadge status={payment.status} label={payment.status} />
                      </div>
                      <p className="mt-2 font-bold leading-snug">
                        {order?.batchTitle || payment.cropName || "Harvest pre-order"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {payment.cropName}
                        {order ? ` · ${formatNumber(order.quantityKg)} kg` : ""}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                        <p className="text-xs text-muted-foreground">
                          {formatDate(payment.createdAt)} · {payment.cardType || "—"}
                        </p>
                        <p className="font-display text-lg font-bold tabular-nums">
                          {formatTaka(payment.amount)}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
