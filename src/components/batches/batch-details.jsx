"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FaBoxOpen,
  FaCartShopping,
  FaChevronRight,
  FaCircleCheck,
  FaSeedling,
  FaTractor,
} from "react-icons/fa6";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { OrderModal } from "@/components/orders/order-modal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const PRIMARY_BUTTON =
  "flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-bold text-on-primary transition-colors hover:bg-primary/90";
const DISABLED_BUTTON =
  "flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-md bg-surface-container px-5 text-sm font-bold text-muted-foreground";

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

export function BatchDetails({ id }) {
  const [batch, setBatch] = useState(null);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [orderOpen, setOrderOpen] = useState(false);
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user;

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    apiFetch(`/api/batches/${id}`, { auth: false })
      .then((data) => {
        if (cancelled) return;
        setBatch(data);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 404) {
          setMissing(true);
        } else {
          setError(err.message || "Could not load this harvest batch");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  if (missing) notFound();

  if (!batch && !error) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <Skeleton className="h-4 w-72" />
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,0.9fr)]">
          <div className="space-y-6">
            <Skeleton className="aspect-[16/10] w-full rounded-lg" />
            <div className="space-y-4 rounded-lg border border-border/70 bg-white p-6 shadow-card sm:p-8">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-10 w-4/5" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-2/3" />
              <div className="grid grid-cols-2 gap-4 pt-4 sm:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            </div>
          </div>
          <Skeleton className="h-96 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (error || !batch) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-20 sm:px-6">
        <div className="rounded-lg border border-border bg-white p-8 text-center shadow-card">
          <FaBoxOpen className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-4 text-2xl font-bold">Unable to load harvest batch</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error || "This harvest batch could not be found."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button
              onClick={() => {
                setError("");
                setReloadKey((key) => key + 1);
              }}
            >
              Try again
            </Button>
            <Link href="/batches">
              <Button variant="outline">Browse Harvests</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalKg = Number(batch.totalKg) || 0;
  const availableKg = Number(batch.availableKg) || 0;
  const soldKg = Math.max(0, totalKg - availableKg);
  const progressPercent = totalKg > 0 ? Math.min(100, Math.max(0, (soldKg / totalKg) * 100)) : 0;
  const soldOut = availableKg <= 0;
  const harvestTime = new Date(batch.harvestDate).getTime();
  const harvestPassed = batch.harvestPassed === true;
  const estDelivery = Number.isNaN(harvestTime) ? null : new Date(harvestTime + 2 * 86400000);
  const minOrderKg = Number(batch.minOrderKg) || 0;
  const pricePerKg = Number(batch.pricePerKg) || 0;
  const deliveryCharge = Number(batch.deliveryCharge) || 0;
  const minOrderTotal = minOrderKg * pricePerKg + deliveryCharge;
  const batchRef = `BATCH-${String(batch._id).slice(-6).toUpperCase()}`;

  let orderAction = null;
  let disabledReason = "";

  if (sessionPending) {
    orderAction = (
      <span className={DISABLED_BUTTON}>
        <FaCartShopping className="h-4 w-4" />
        Checking account...
      </span>
    );
  } else if (batch.status !== "open") {
    disabledReason = `This harvest is ${batch.status} and no longer accepts pre-orders.`;
  } else if (soldOut) {
    disabledReason = "Sold out — every kilogram in this harvest has been pre-ordered.";
  } else if (harvestPassed) {
    disabledReason = "The harvest date for this batch has passed.";
  } else if (!user) {
    orderAction = (
      <Link
        href={`/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`}
        className={PRIMARY_BUTTON}
      >
        <FaCartShopping className="h-4 w-4" />
        Pre-order Now
      </Link>
    );
  } else if (user.role !== "user") {
    disabledReason = "Only buyers can place orders.";
  } else {
    orderAction = (
      <button type="button" onClick={() => setOrderOpen(true)} className={PRIMARY_BUTTON}>
        <FaCartShopping className="h-4 w-4" />
        Pre-order Now
      </button>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <FaChevronRight className="h-2.5 w-2.5" />
        <Link href="/batches" className="hover:text-primary">
          Harvest Batches
        </Link>
        <FaChevronRight className="h-2.5 w-2.5" />
        <span className="max-w-full truncate text-foreground">{batch.title}</span>
      </nav>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,0.9fr)]">
        <div className="min-w-0 space-y-6">
          <div className="aspect-[16/10] overflow-hidden rounded-lg border border-border/60 bg-surface-low shadow-card">
            {batch.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={batch.image} alt={batch.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <FaSeedling className="h-12 w-12 text-primary/60" />
              </div>
            )}
          </div>

          <div className="rounded-lg border border-border/70 bg-white p-6 shadow-card sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {batch.status === "open" ? (
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold",
                    soldOut
                      ? "bg-[#FEE2E2] text-[#991B1B]"
                      : "bg-primary-container text-on-primary-container",
                  )}
                >
                  {soldOut ? "Sold Out" : "Open Pre-order"}
                </span>
              ) : (
                <StatusBadge status={batch.status} />
              )}
              <span className="inline-flex items-center rounded-full bg-accent-container px-3 py-1 text-xs font-bold text-on-accent-container">
                {batch.category}
              </span>
              <span className="inline-flex items-center rounded-full bg-surface-low px-3 py-1 text-xs font-bold text-foreground/80">
                {batch.cropName}
              </span>
              <span className="ml-auto font-mono text-xs font-semibold text-muted-foreground">
                {batchRef}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {batch.title}
            </h1>
            <p className="mt-4 leading-7 text-muted-foreground">{batch.description}</p>

            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border/70 pt-5 sm:grid-cols-3">
              <DetailItem label="District" value={batch.district} />
              <DetailItem label="Harvest Date" value={formatDate(batch.harvestDate)} />
              <DetailItem label="Price per kg" value={formatTaka(pricePerKg)} />
              <DetailItem label="Minimum Order" value={`${formatNumber(minOrderKg)} kg`} />
              <DetailItem label="Delivery Charge" value={`${formatTaka(deliveryCharge)} flat`} />
              <DetailItem label="Est. Delivery" value={formatDate(estDelivery)} />
            </div>

            <div className="mt-6 border-t border-border/70 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">Batch Capacity</p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  <span className="font-bold text-foreground">{formatNumber(availableKg)} kg</span>{" "}
                  available of{" "}
                  <span className="font-bold text-foreground">{formatNumber(totalKg)} kg</span>{" "}
                  total
                </p>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-container">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {soldOut
                  ? "This harvest is fully pre-ordered."
                  : `${formatNumber(soldKg)} kg already pre-ordered.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-lg border border-border/70 bg-white p-5 shadow-card">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container text-primary">
              <FaTractor className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="font-bold">{batch.farmName || "Farmer Group"}</p>
                <span title="Verified farmer group">
                  <FaCircleCheck
                    className="h-3.5 w-3.5 text-primary"
                    aria-label="Verified farmer group"
                  />
                </span>
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Operator: {batch.operatorName} · {batch.district}
              </p>
            </div>
          </div>
        </div>

        <aside className="rounded-lg border border-border/70 bg-white p-6 shadow-card lg:sticky lg:top-24">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold leading-tight">Pre-order Now</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Pay online now; dispatched on {formatDate(batch.harvestDate)}.
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-display text-2xl font-bold leading-none tabular-nums">
                {formatTaka(pricePerKg)}
              </p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">/ kg</p>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 rounded-md border border-border bg-surface-low p-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Price per kg</span>
              <span className="font-semibold tabular-nums">{formatTaka(pricePerKg)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Minimum order</span>
              <span className="font-semibold tabular-nums">{formatNumber(minOrderKg)} kg</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Available now</span>
              <span className="font-semibold tabular-nums">
                {formatNumber(availableKg)} kg of {formatNumber(totalKg)} kg
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Delivery charge</span>
              <span className="font-semibold tabular-nums">{formatTaka(deliveryCharge)}</span>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border/80 pt-2.5">
              <div>
                <p className="font-bold">Min. order estimate</p>
                <p className="text-xs text-muted-foreground">
                  {formatNumber(minOrderKg)} kg × {formatTaka(pricePerKg)} + delivery
                </p>
              </div>
              <span className="font-display text-lg font-bold tabular-nums">
                {formatTaka(minOrderTotal)}
              </span>
            </div>
          </div>

          <div className="mt-5">
            {orderAction || (
              <button type="button" disabled className={DISABLED_BUTTON}>
                <FaCartShopping className="h-4 w-4" />
                Pre-order Now
              </button>
            )}
            {disabledReason && (
              <p className="mt-3 rounded-md bg-accent-container px-3 py-2 text-center text-xs font-semibold text-on-accent-container">
                {disabledReason}
              </p>
            )}
            {!user && !sessionPending && !disabledReason && (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                You will be asked to login as a buyer, then brought back to this batch.
              </p>
            )}
          </div>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            100% refundable if the harvest is cancelled or under-yields.
          </p>
        </aside>
      </div>

      {orderOpen && user && (
        <OrderModal
          batch={batch}
          user={user}
          onOpenChange={setOrderOpen}
          onStockChanged={() => setReloadKey((key) => key + 1)}
        />
      )}
    </div>
  );
}
