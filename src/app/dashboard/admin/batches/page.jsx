"use client";

import { useEffect, useState } from "react";
import {
  FaBoxOpen,
  FaLeaf,
  FaMagnifyingGlass,
  FaTractor,
  FaXmark,
} from "react-icons/fa6";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { DashboardHeader } from "@/components/dashboard/page-header";
import { FilterTabs } from "@/components/dashboard/filter-tabs";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardAccess } from "@/components/layout/dashboard-access";

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "Dispatched", value: "dispatched" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

function BatchThumb({ batch }) {
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-low">
      {batch.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={batch.image} alt={batch.title} className="h-full w-full object-cover" />
      ) : (
        <FaLeaf className="h-4 w-4 text-primary" />
      )}
    </div>
  );
}

function BatchesSkeleton() {
  return (
    <div className="rounded-lg border border-border/70 bg-white p-6 shadow-card">
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3.5 w-1/3" />
            </div>
            <Skeleton className="hidden h-4 w-32 sm:block" />
            <Skeleton className="hidden h-4 w-20 md:block" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminBatchesPage() {
  const { ready } = useDashboardAccess();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [batches, setBatches] = useState([]);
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

    apiFetch(`/api/admin/batches${qs ? `?${qs}` : ""}`)
      .then((data) => {
        if (cancelled) return;
        setBatches(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Failed to load harvest batches");
        toast.error(err.message || "Failed to load harvest batches");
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

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="All Harvest Batches"
        subtitle="Platform-wide oversight of all farmer cooperative harvest listings and fulfillment stages."
      />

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
              placeholder="Search batch, crop, or farm..."
              aria-label="Search harvest batches"
              className="h-10 w-full rounded-md border border-input bg-white pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <BatchesSkeleton />
      ) : error && batches.length === 0 ? (
        <div className="rounded-lg border border-border/70 bg-white shadow-card">
          <EmptyState
            icon={FaBoxOpen}
            title="Unable to load harvest batches"
            description={error}
            action={<Button onClick={retry}>Try Again</Button>}
          />
        </div>
      ) : batches.length === 0 ? (
        <div className="rounded-lg border border-border/70 bg-white shadow-card">
          <EmptyState
            icon={hasFilters ? FaMagnifyingGlass : FaTractor}
            title={hasFilters ? "No batches match these filters" : "No harvest batches yet"}
            description={
              hasFilters
                ? "Try a different status or search term to find the harvest batches you're looking for."
                : "Verified farmer groups haven't listed any harvest batches yet. Check back soon."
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
                    <th className="px-5 py-3.5">Batch</th>
                    <th className="px-5 py-3.5">Operator &amp; District</th>
                    <th className="px-5 py-3.5">Harvest Date</th>
                    <th className="px-5 py-3.5">Sold / Total</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {batches.map((batch) => {
                    const soldKg = Math.max(0, (batch.totalKg || 0) - (batch.availableKg || 0));
                    return (
                      <tr key={batch._id} className="border-b border-border/50 align-middle last:border-0">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <BatchThumb batch={batch} />
                            <div className="min-w-0">
                              <p className="font-bold leading-snug">{batch.title}</p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {batch.cropName} · {batch.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold leading-snug">{batch.farmName || "—"}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {batch.operatorName} · {batch.district}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                          {formatDate(batch.harvestDate)}
                        </td>
                        <td className="px-5 py-4 tabular-nums">
                          <span className="font-bold">{formatNumber(soldKg)}</span>
                          <span className="text-muted-foreground">
                            {" "}
                            / {formatNumber(batch.totalKg)} kg
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="font-display text-base font-bold tabular-nums">
                            {formatTaka(batch.pricePerKg)}
                          </span>
                          <span className="text-xs text-muted-foreground"> / kg</span>
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={batch.status} />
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
            {batches.map((batch) => {
              const soldKg = Math.max(0, (batch.totalKg || 0) - (batch.availableKg || 0));
              return (
                <article
                  key={batch._id}
                  className="rounded-lg border border-border/70 bg-white p-4 shadow-card"
                >
                  <div className="flex items-start gap-3">
                    <BatchThumb batch={batch} />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold leading-snug">{batch.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {batch.cropName} · {batch.category}
                      </p>
                    </div>
                    <StatusBadge status={batch.status} className="shrink-0" />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border/70 pt-3 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Operator</dt>
                      <dd className="mt-0.5 font-semibold">{batch.farmName || "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">District</dt>
                      <dd className="mt-0.5 font-semibold">{batch.district}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Harvest Date</dt>
                      <dd className="mt-0.5 font-semibold">{formatDate(batch.harvestDate)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Sold / Total</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">
                        {formatNumber(soldKg)} / {formatNumber(batch.totalKg)} kg
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 border-t border-border/70 pt-3 text-sm">
                    <span className="font-display text-base font-bold tabular-nums">
                      {formatTaka(batch.pricePerKg)}
                    </span>
                    <span className="text-muted-foreground"> / kg</span>
                  </p>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
