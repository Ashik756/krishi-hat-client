import { Suspense } from "react";
import { BatchesBrowser } from "@/components/batches/batches-browser";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Harvest Batches — KrishiHaat",
  description:
    "Browse upcoming harvest batches from verified Bangladeshi farmer groups and pre-order fresh produce by the kg.",
};

function BatchesFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
      <Skeleton className="h-11 w-80 max-w-full" />
      <Skeleton className="mt-3 h-5 w-96 max-w-full" />
      <Skeleton className="mt-7 h-28 w-full" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-96 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function BatchesPage() {
  return (
    <Suspense fallback={<BatchesFallback />}>
      <BatchesBrowser />
    </Suspense>
  );
}
