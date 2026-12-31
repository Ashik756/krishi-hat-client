"use client";

import { useEffect, useState } from "react";
import {
  FaCircleCheck,
  FaCreditCard,
  FaMagnifyingGlass,
  FaReceipt,
  FaSackDollar,
  FaTriangleExclamation,
  FaXmark,
} from "react-icons/fa6";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatTaka, formatTime } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { DashboardHeader } from "@/components/dashboard/page-header";
import { StatCard, StatCardsSkeleton } from "@/components/dashboard/stat-card";
import { FilterTabs } from "@/components/dashboard/filter-tabs";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardAccess } from "@/components/layout/dashboard-access";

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
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="hidden h-4 w-28 sm:block" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminTransactionsPage() {
  const { ready } = useDashboardAccess();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Debounce the search box so typing doesn't fire a request on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (query) params.set("search", query);
    const qs = params.toString();

    apiFetch(`/api/admin/payments${qs ? `?${qs}` : ""}`)
      .then((data) => {
        if (cancelled) return;
        setPayments(Array.isArray(data?.payments) ? data.payments : []);
        setSummary(data?.summary || null);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Failed to load transactions");
        toast.error(err.message || "Failed to load transactions");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [statusFilter, query, reloadKey, ready]);

  function changeStatus(next) {
    if (next === statusFilter) return;
    setLoading(true);
    setStatusFilter(next);
  }

  function retry() {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  const hasFilters = statusFilter !== "all" || search.trim() !== "";
  const unsuccessfulCount = (summary?.failedCount || 0) + (summary?.cancelledCount || 0);

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Platform Transactions"
        subtitle="Audit all online BDT pre-order payments, pending settlements, and buyer refunds."
      />

      {loading && !summary ? (
        <PaymentsSkeleton />
      ) : error && !summary ? (
        <div className="rounded-lg border border-border/70 bg-white shadow-card">
          <EmptyState
            icon={FaCreditCard}
            title="Unable to load transactions"
            description={error}
            action={<Button onClick={retry}>Try Again</Button>}
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <StatCard
              icon={FaSackDollar}
              tone="green"
              label="Total Valid Revenue"
              value={formatTaka(summary?.totalValidRevenue || 0)}
              valueClassName="text-primary"
              hint="Excludes failed, cancelled & refunded orders"
            />
            <StatCard
              icon={FaCircleCheck}
              tone="blue"
              label="Successful Payments"
              value={summary?.validCount || 0}
              hint="Validated through SSLCommerz"
            />
            <StatCard
              icon={FaTriangleExclamation}
              tone="amber"
              label="Unsuccessful Attempts"
              value={unsuccessfulCount}
              valueClassName="text-[#9A3412]"
              hint={`${summary?.failedCount || 0} failed · ${summary?.cancelledCount || 0} cancelled`}
            />
          </div>

          <div className="rounded-lg border border-border/70 bg-white p-4 shadow-card">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <FilterTabs
                options={STATUS_FILTERS}
                value={statusFilter}
                onChange={changeStatus}
                className="order-2 xl:order-1"
              />
              <div className="relative order-1 xl:order-2 xl:w-80">
                <FaMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setLoading(true);
                  }}
                  placeholder="Search TXN ID, buyer, or crop..."
                  aria-label="Search transactions"
                  className="h-10 w-full rounded-md border border-input bg-white pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="rounded-lg border border-border/70 bg-white p-6 shadow-card">
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="hidden h-4 w-28 sm:block" />
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          ) : payments.length === 0 ? (
            <div className="rounded-lg border border-border/70 bg-white shadow-card">
              <EmptyState
                icon={hasFilters ? FaMagnifyingGlass : FaReceipt}
                title={
                  hasFilters ? "No transactions match these filters" : "No transactions yet"
                }
                description={
                  hasFilters
                    ? "Try a different status or search term to find the payment record you need."
                    : "Online payment attempts will appear here as soon as buyers check out through SSLCommerz."
                }
                action={
                  hasFilters ? (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setStatusFilter("all");
                        setSearch("");
                        setLoading(true);
                      }}
                    >
                      <FaXmark className="h-3.5 w-3.5" />
                      Clear Filters
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-lg border border-border/70 bg-white shadow-card md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left text-sm">
                    <thead className="border-b border-border/70 bg-surface-low text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th className="px-5 py-3.5">Transaction ID</th>
                        <th className="px-5 py-3.5">Date &amp; Time</th>
                        <th className="px-5 py-3.5">Buyer &amp; Order</th>
                        <th className="px-5 py-3.5">Method</th>
                        <th className="px-5 py-3.5 text-right">Amount</th>
                        <th className="px-5 py-3.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((payment) => (
                        <tr
                          key={payment._id}
                          className="border-b border-border/50 align-middle last:border-0"
                        >
                          <td className="px-5 py-4">
                            <p className="break-all font-mono text-xs font-semibold text-foreground">
                              {payment.tranId}
                            </p>
                            {payment.valId && (
                              <p className="mt-0.5 break-all font-mono text-[11px] text-muted-foreground">
                                {payment.valId}
                              </p>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">
                            <p className="font-semibold text-foreground">
                              {formatDate(payment.createdAt)}
                            </p>
                            <p className="mt-0.5">{formatTime(payment.createdAt)}</p>
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-bold leading-snug">
                              {payment.buyerName || payment.buyerEmail || "Buyer"}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {payment.batchTitle || payment.cropName || "Harvest pre-order"}
                              {payment.operatorEmail ? ` · ${payment.operatorEmail}` : ""}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-muted-foreground">
                            {payment.cardType || "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right">
                            <span className="font-display text-base font-bold tabular-nums">
                              {formatTaka(payment.amount)}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <StatusBadge status={payment.status} label={payment.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile cards */}
              <div className="space-y-4 md:hidden">
                {payments.map((payment) => (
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
                      {payment.buyerName || payment.buyerEmail || "Buyer"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {payment.batchTitle || payment.cropName || "Harvest pre-order"}
                      {payment.operatorEmail ? ` · ${payment.operatorEmail}` : ""}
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
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
