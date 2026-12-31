"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FaChevronLeft,
  FaChevronRight,
  FaMagnifyingGlass,
  FaSeedling,
  FaXmark,
} from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import { CROP_CATEGORIES } from "@/constants/categories";
import { DISTRICTS } from "@/constants/districts";
import { cn } from "@/lib/utils";
import { BatchCard, BatchCardSkeleton } from "./batch-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const PAGE_SIZE = 9;
const DEFAULT_SORT = "harvest-asc";

const SORT_OPTIONS = [
  { value: "harvest-asc", label: "Harvest date: Soonest" },
  { value: "newest", label: "Newest listed" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories" },
  ...CROP_CATEGORIES.map((category) => ({ value: category, label: category })),
];

const DISTRICT_OPTIONS = [
  { value: "all", label: "All Districts" },
  ...DISTRICTS.map((district) => ({ value: district, label: district })),
];

function getPageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((page) => pages.add(page));
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) out.push(`gap-${page}`);
    out.push(page);
  });
  return out;
}

function SearchBox({ initialValue, onSearch }) {
  const [value, setValue] = useState(initialValue);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value.trim());
      }}
      className="relative"
    >
      <FaMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search title or crop..."
        aria-label="Search harvest batches"
        className="h-11 pl-9 pr-10"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setValue("");
            if (initialValue) onSearch("");
          }}
          className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-surface-low"
        >
          <FaXmark className="h-3.5 w-3.5" />
        </button>
      )}
    </form>
  );
}

export function BatchesBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const district = searchParams.get("district") || "";
  const sort = searchParams.get("sort") || DEFAULT_SORT;
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const hasFilters = !!search || !!category || !!district || sort !== DEFAULT_SORT;

  useEffect(() => {
    let cancelled = false;
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (category) query.set("category", category);
    if (district) query.set("district", district);
    query.set("sort", sort);
    query.set("page", String(page));
    query.set("limit", String(PAGE_SIZE));

    apiFetch(`/api/batches?${query.toString()}`, { auth: false })
      .then((data) => {
        if (cancelled) return;
        setResult(data);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setResult(null);
        setError(err.message || "Could not load harvest batches");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search, category, district, sort, page, reloadKey]);

  function applyParams(updates, { scroll = false } = {}) {
    setLoading(true);
    setError("");
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === undefined || value === "") params.delete(key);
      else params.set(key, value);
    }
    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname, { scroll });
  }

  function updateFilter(key, value) {
    applyParams({ [key]: value || null, page: null });
  }

  function clearFilters() {
    applyParams({ search: null, category: null, district: null, sort: null, page: null });
  }

  function goToPage(nextPage) {
    applyParams({ page: nextPage > 1 ? String(nextPage) : null }, { scroll: true });
  }

  function retry() {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  const batches = result?.batches || [];
  const total = result?.total || 0;
  const totalPages = result?.totalPages || 0;
  const currentPage = result?.page || page;
  const start = total === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const end = total === 0 ? 0 : start + batches.length - 1;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
      <div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Upcoming Harvest Batches</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Filter by crop category, district, or harvest date to reserve fresh produce by the kg.
        </p>
      </div>

      <div className="mt-7 rounded-lg border border-border/70 bg-white p-4 shadow-card sm:p-5">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="space-y-1.5">
            <Label htmlFor="batches-search">Search</Label>
            <SearchBox
              key={search}
              initialValue={search}
              onSearch={(value) => updateFilter("search", value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="batches-category">Category</Label>
            <Select
              id="batches-category"
              value={category || "all"}
              onValueChange={(value) => updateFilter("category", value === "all" ? "" : value)}
              options={CATEGORY_OPTIONS}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="batches-district">District</Label>
            <Select
              id="batches-district"
              value={district || "all"}
              onValueChange={(value) => updateFilter("district", value === "all" ? "" : value)}
              options={DISTRICT_OPTIONS}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="batches-sort">Sort by</Label>
            <Select
              id="batches-sort"
              value={sort}
              onValueChange={(value) =>
                updateFilter("sort", value === DEFAULT_SORT ? "" : value)
              }
              options={SORT_OPTIONS}
              className="h-11"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {loading
            ? "Loading harvest batches..."
            : error
              ? "Harvest batches unavailable"
              : total === 0
                ? "No harvest batches found"
                : `Showing ${start}–${end} of ${total} harvest batches`}
        </p>
        {hasFilters && !loading && (
          <button
            type="button"
            onClick={clearFilters}
            className="cursor-pointer text-sm font-bold text-primary hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="mt-5 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, index) => <BatchCardSkeleton key={index} />)
        ) : error ? (
          <div className="col-span-full flex flex-col items-center gap-3 rounded-lg border border-border bg-white px-6 py-14 text-center shadow-card">
            <FaSeedling className="h-10 w-10 text-primary" />
            <h2 className="text-xl font-bold">Could not load harvest batches</h2>
            <p className="max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={retry} className="mt-2">
              Try again
            </Button>
          </div>
        ) : batches.length === 0 ? (
          <div className="col-span-full flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-white px-6 py-14 text-center">
            <FaSeedling className="h-10 w-10 text-primary" />
            <h2 className="text-xl font-bold">
              {hasFilters ? "No harvests match your filters" : "No open harvest batches right now"}
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              {hasFilters
                ? "Try a different crop, district, or search term to discover upcoming harvests."
                : "Verified farmer groups list new harvests throughout the season. Check back soon or explore selling your own harvest."}
            </p>
            {hasFilters ? (
              <Button variant="outline" onClick={clearFilters} className="mt-2">
                Clear filters
              </Button>
            ) : (
              <Link href="/register" className="mt-2">
                <Button variant="outline">Sell Your Harvest</Button>
              </Link>
            )}
          </div>
        ) : (
          batches.map((batch, index) => (
            <BatchCard key={batch._id} batch={batch} index={index} />
          ))
        )}
      </div>

      {!loading && !error && totalPages > 1 && (
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-white px-3 text-sm font-bold text-foreground transition-colors hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-45"
          >
            <FaChevronLeft className="h-3 w-3" />
            Previous
          </button>

          {getPageNumbers(currentPage, totalPages).map((item) =>
            typeof item === "number" ? (
              <button
                key={item}
                type="button"
                onClick={() => goToPage(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-bold transition-colors",
                  item === currentPage
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border bg-white text-foreground hover:bg-surface-low",
                )}
              >
                {item}
              </button>
            ) : (
              <span key={item} className="px-1 text-sm text-muted-foreground">
                …
              </span>
            ),
          )}

          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-white px-3 text-sm font-bold text-foreground transition-colors hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
            <FaChevronRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
