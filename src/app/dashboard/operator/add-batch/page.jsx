"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaLock, FaSeedling } from "react-icons/fa6";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { BatchForm } from "@/components/operator/batch-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useDashboardAccess } from "@/components/layout/dashboard-access";

export default function AddBatchPage() {
  const router = useRouter();
  const { ready } = useDashboardAccess();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const verified = user?.isVerified === true;
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready || !verified) return;
    let cancelled = false;
    apiFetch("/api/crops", { auth: false })
      .then((data) => {
        if (!cancelled) setCrops(data);
      })
      .catch((err) => {
        if (!cancelled) toast.error(err.message || "Failed to load crops");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, verified]);

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-80" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!verified) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-border bg-white p-8 text-center shadow-card">
        <FaLock className="mx-auto h-10 w-10 text-accent" />
        <h1 className="mt-4 text-2xl font-bold">Add Batch is locked</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your account is waiting for admin verification. You can create batches after you are
          verified.
        </p>
        <Link href="/dashboard/operator" className="mt-5 inline-block">
          <Button variant="outline">Back to Overview</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Add a Harvest Batch</h1>
        <p className="mt-1 text-muted-foreground">
          Publish an upcoming harvest as a pre-order batch for buyers.
        </p>
      </div>

      <div className="rounded-lg border border-border/70 bg-white p-5 shadow-card sm:p-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        ) : crops.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <FaSeedling className="h-10 w-10 text-primary" />
            <h2 className="text-xl font-bold">No active crops available</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              An admin needs to add active crops before you can create a batch.
            </p>
          </div>
        ) : (
          <BatchForm
            crops={crops}
            user={user}
            onSaved={() => router.push("/dashboard/operator/my-batches")}
          />
        )}
      </div>
    </div>
  );
}
