"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaBoxOpen,
  FaEye,
  FaPenToSquare,
  FaPlus,
  FaTruckFast,
  FaTrashCan,
  FaCircleCheck,
  FaBan,
} from "react-icons/fa6";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { BatchForm } from "@/components/operator/batch-form";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardAccess } from "@/components/layout/dashboard-access";

const CONFIRM_COPY = {
  dispatched: {
    title: "Mark batch as dispatched?",
    description: "Confirmed orders for this batch will be marked as dispatched.",
    confirmText: "Mark Dispatched",
    destructive: false,
  },
  delivered: {
    title: "Mark batch as delivered?",
    description: "Dispatched orders for this batch will be marked as delivered.",
    confirmText: "Mark Delivered",
    destructive: false,
  },
  cancelled: {
    title: "Cancel this batch?",
    description:
      "Confirmed orders will be cancelled and their payments marked as Refund Pending. This cannot be undone.",
    confirmText: "Cancel Batch",
    destructive: true,
  },
  delete: {
    title: "Delete this batch?",
    description:
      "This permanently removes the batch. Batches with confirmed orders cannot be deleted.",
    confirmText: "Delete Batch",
    destructive: true,
  },
};

export default function MyBatchesPage() {
  const { ready } = useDashboardAccess();
  const [batches, setBatches] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editBatch, setEditBatch] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    apiFetch("/api/batches/mine/list")
      .then((data) => {
        if (!cancelled) setBatches(data);
      })
      .catch((err) => {
        if (!cancelled) toast.error(err.message || "Failed to load batches");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    apiFetch("/api/crops", { auth: false })
      .then((data) => {
        if (!cancelled) setCrops(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [ready]);

  function askAction(batch, type) {
    setPendingAction({ batch, type });
  }

  async function handleConfirm() {
    if (!pendingAction) return;
    const { batch, type } = pendingAction;
    setProcessing(true);
    try {
      if (type === "delete") {
        await apiFetch(`/api/batches/${batch._id}`, { method: "DELETE" });
        toast.success("Batch deleted");
        setBatches((prev) => prev.filter((item) => item._id !== batch._id));
      } else {
        const updated = await apiFetch(`/api/batches/${batch._id}/status`, {
          method: "PATCH",
          body: { status: type },
        });
        setBatches((prev) => prev.map((item) => (item._id === batch._id ? updated : item)));
        toast.success(
          type === "dispatched"
            ? "Batch marked as dispatched"
            : type === "delivered"
              ? "Batch marked as delivered"
              : "Batch cancelled",
        );
      }
      setPendingAction(null);
    } catch (err) {
      toast.error(err.message || "Action failed");
    } finally {
      setProcessing(false);
    }
  }

  const copy = pendingAction ? CONFIRM_COPY[pendingAction.type] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Batches</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your harvest batches, update statuses and check buyer orders.
          </p>
        </div>
        <Link href="/dashboard/operator/add-batch">
          <Button>
            <FaPlus className="h-3.5 w-3.5" />
            Add Batch
          </Button>
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-border/70 bg-white shadow-card">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-14 w-14" />
                <Skeleton className="h-5 flex-1" />
                <Skeleton className="hidden h-5 w-24 sm:block" />
                <Skeleton className="h-8 w-24" />
              </div>
            ))}
          </div>
        ) : batches.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <FaBoxOpen className="h-10 w-10 text-primary" />
            <h2 className="text-xl font-bold">No batches yet</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Create your first harvest batch so buyers can start pre-ordering.
            </p>
            <Link href="/dashboard/operator/add-batch" className="mt-2">
              <Button>
                <FaPlus className="h-3.5 w-3.5" />
                Add Batch
              </Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="border-b border-border/70 bg-surface-low text-xs font-bold text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Batch</th>
                  <th className="px-5 py-3">Harvest Date</th>
                  <th className="px-5 py-3">Sold / Total</th>
                  <th className="px-5 py-3">Price / kg</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((batch) => {
                  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);
                  return (
                    <tr key={batch._id} className="border-b border-border/50 align-top last:border-0">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-low">
                            {batch.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={batch.image} alt={batch.title} className="h-full w-full object-cover" />
                            ) : (
                              <FaBoxOpen className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold">{batch.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {batch.cropName} · {batch.district}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{formatDate(batch.harvestDate)}</td>
                      <td className="px-5 py-3 tabular-nums">
                        {formatNumber(soldKg)} / {formatNumber(batch.totalKg)} kg
                      </td>
                      <td className="px-5 py-3 tabular-nums">{formatTaka(batch.pricePerKg)}</td>
                      <td className="px-5 py-3">
                        <StatusBadge status={batch.status} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Link href={`/dashboard/operator/my-batches/${batch._id}`}>
                            <Button variant="outline" size="sm">
                              <FaEye className="h-3 w-3" />
                              View Orders
                            </Button>
                          </Link>
                          {batch.status === "open" && (
                            <Button variant="ghost" size="sm" onClick={() => setEditBatch(batch)}>
                              <FaPenToSquare className="h-3 w-3" />
                              Edit
                            </Button>
                          )}
                          {batch.status === "open" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => askAction(batch, "dispatched")}
                            >
                              <FaTruckFast className="h-3 w-3" />
                              Mark Dispatched
                            </Button>
                          )}
                          {batch.status === "dispatched" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => askAction(batch, "delivered")}
                            >
                              <FaCircleCheck className="h-3 w-3" />
                              Mark Delivered
                            </Button>
                          )}
                          {batch.status === "open" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-[#9A3412]"
                              onClick={() => askAction(batch, "cancelled")}
                            >
                              <FaBan className="h-3 w-3" />
                              Cancel Batch
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive"
                            onClick={() => askAction(batch, "delete")}
                          >
                            <FaTrashCan className="h-3 w-3" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!editBatch}
        onOpenChange={(open) => {
          if (!open) setEditBatch(null);
        }}
        title="Edit Batch"
        description="Only open batches can be edited."
        className="max-w-2xl"
      >
        {editBatch && (
          <BatchForm
            key={editBatch._id}
            crops={crops}
            initialBatch={editBatch}
            onCancel={() => setEditBatch(null)}
            onSaved={(updated) => {
              setBatches((prev) =>
                prev.map((item) => (item._id === updated._id ? updated : item)),
              );
              setEditBatch(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!pendingAction}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
        title={copy?.title || ""}
        description={copy?.description || ""}
        confirmText={copy?.confirmText || "Confirm"}
        destructive={copy?.destructive}
        onConfirm={handleConfirm}
        loading={processing}
      />
    </div>
  );
}
