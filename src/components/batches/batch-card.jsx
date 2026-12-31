"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { FaLocationDot, FaSeedling } from "react-icons/fa6";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function BatchCard({ batch, index = 0 }) {
  const soldOut = Number(batch.availableKg) <= 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.35, delay: Math.min(index, 5) * 0.06, ease: [0.2, 0, 0, 1] }}
      className="h-full min-w-0"
    >
      <div className="group flex h-full flex-col overflow-hidden rounded-lg border border-border/70 bg-white shadow-card transition-transform duration-150 hover:-translate-y-0.5">
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-low">
          {batch.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={batch.image}
              alt={batch.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <FaSeedling className="h-10 w-10 text-primary/60" />
            </div>
          )}
          <span
            className={cn(
              "absolute left-3 top-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-bold",
              soldOut
                ? "bg-[#FEE2E2] text-[#991B1B]"
                : "bg-primary-container text-on-primary-container",
            )}
          >
            {soldOut ? "Sold Out" : "Open Pre-order"}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-center justify-between gap-3 text-xs font-semibold text-muted-foreground">
            <span className="truncate">{batch.cropName}</span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <FaLocationDot className="h-3 w-3" />
              {batch.district}
            </span>
          </div>

          <h3 className="line-clamp-2 min-h-[3.25rem] text-lg font-bold leading-snug">
            {batch.title}
          </h3>

          <div className="grid grid-cols-2 gap-3 border-y border-border/60 py-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                Harvest Date
              </p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums">
                {formatDate(batch.harvestDate)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                Available
              </p>
              <p
                className={cn(
                  "mt-0.5 text-sm font-semibold tabular-nums",
                  soldOut && "text-destructive",
                )}
              >
                {soldOut ? "0 kg left" : `${formatNumber(batch.availableKg)} kg left`}
              </p>
            </div>
          </div>

          <div className="mt-auto flex items-end justify-between gap-3 pt-1">
            <div className="min-w-0">
              <p className="font-display text-xl font-bold leading-none tabular-nums">
                {formatTaka(batch.pricePerKg)}{" "}
                <span className="font-sans text-xs font-semibold text-muted-foreground">/ kg</span>
              </p>
              <p className="mt-1.5 truncate text-xs text-muted-foreground">
                {batch.farmName || batch.operatorName}
              </p>
            </div>

            {soldOut ? (
              <span className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-surface-container px-4 text-xs font-bold text-muted-foreground">
                Sold Out
              </span>
            ) : (
              <Link
                href={`/batches/${batch._id}`}
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-primary px-4 text-xs font-bold text-on-primary transition-colors hover:bg-primary/90"
              >
                View Details
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function BatchCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border/70 bg-white shadow-card">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex justify-between gap-3">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3.5 w-20" />
        </div>
        <Skeleton className="h-6 w-4/5" />
        <div className="grid grid-cols-2 gap-3 border-y border-border/60 py-3">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-24" />
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-1">
          <div className="space-y-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-3.5 w-28" />
          </div>
          <Skeleton className="h-9 w-24" />
        </div>
      </div>
    </div>
  );
}
