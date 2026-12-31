"use client";

import { useEffect, useState } from "react";
import { FaPenToSquare, FaPlus, FaSeedling, FaTrashCan } from "react-icons/fa6";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { CROP_CATEGORIES } from "@/constants/categories";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUpload } from "@/components/image-upload";
import { useDashboardAccess } from "@/components/layout/dashboard-access";

const EMPTY_FORM = {
  name: "",
  category: "",
  season: "",
  description: "",
  image: "",
  isActive: true,
};

export default function AdminCropsPage() {
  const { ready } = useDashboardAccess();
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    apiFetch("/api/crops/all")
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
  }, [ready]);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(crop) {
    setEditingId(crop._id);
    setForm({
      name: crop.name || "",
      category: crop.category || "",
      season: crop.season || "",
      description: crop.description || "",
      image: crop.image || "",
      isActive: crop.isActive !== false,
    });
    setErrors({});
    setFormOpen(true);
  }

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Crop name is required";
    if (!CROP_CATEGORIES.includes(form.category)) nextErrors.category = "Select a category";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        season: form.season.trim(),
        description: form.description.trim(),
      };
      if (editingId) {
        const updated = await apiFetch(`/api/crops/${editingId}`, {
          method: "PATCH",
          body: payload,
        });
        setCrops((prev) => prev.map((item) => (item._id === editingId ? updated : item)));
        toast.success("Crop updated");
      } else {
        const created = await apiFetch("/api/crops", { method: "POST", body: payload });
        setCrops((prev) => [created, ...prev]);
        toast.success("Crop added");
      }
      setFormOpen(false);
    } catch (err) {
      toast.error(err.message || "Could not save crop");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(crop) {
    setTogglingId(crop._id);
    try {
      const updated = await apiFetch(`/api/crops/${crop._id}`, {
        method: "PATCH",
        body: { isActive: !crop.isActive },
      });
      setCrops((prev) => prev.map((item) => (item._id === crop._id ? { ...item, ...updated } : item)));
      toast.success(updated.isActive ? "Crop activated" : "Crop deactivated");
    } catch (err) {
      toast.error(err.message || "Could not update crop status");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/crops/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Crop deleted");
      setCrops((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Could not delete crop");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manage Crops</h1>
          <p className="mt-1 text-muted-foreground">
            Add crops, edit details and control which crops operators can use for new batches.
          </p>
        </div>
        <Button onClick={openAdd}>
          <FaPlus className="h-3.5 w-3.5" />
          Add Crop
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border/70 bg-white shadow-card">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-12 w-12" />
                <Skeleton className="h-5 flex-1" />
                <Skeleton className="hidden h-5 w-24 sm:block" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        ) : crops.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <FaSeedling className="h-10 w-10 text-primary" />
            <h2 className="text-xl font-bold">No crops yet</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Add seasonal crops so verified operators can publish harvest batches.
            </p>
            <Button onClick={openAdd} className="mt-2">
              <FaPlus className="h-3.5 w-3.5" />
              Add Crop
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border/70 bg-surface-low text-xs font-bold text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Image</th>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Season</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {crops.map((crop) => (
                  <tr key={crop._id} className="border-b border-border/50 last:border-0">
                    <td className="px-5 py-3">
                      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-md bg-surface-low">
                        {crop.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={crop.image} alt={crop.name} className="h-full w-full object-cover" />
                        ) : (
                          <FaSeedling className="h-5 w-5 text-primary" />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-bold">{crop.name}</p>
                      <p className="text-xs text-muted-foreground">Added {formatDate(crop.createdAt)}</p>
                    </td>
                    <td className="px-5 py-3">{crop.category}</td>
                    <td className="px-5 py-3 text-muted-foreground">{crop.season || "—"}</td>
                    <td className="px-5 py-3">
                      <span
                        className={
                          crop.isActive
                            ? "inline-flex rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-bold text-[#166534]"
                            : "inline-flex rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-xs font-bold text-[#991B1B]"
                        }
                      >
                        {crop.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(crop)}>
                          <FaPenToSquare className="h-3 w-3" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggle(crop)}
                          disabled={togglingId === crop._id}
                        >
                          {togglingId === crop._id ? "Saving..." : crop.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          onClick={() => setDeleteTarget(crop)}
                        >
                          <FaTrashCan className="h-3 w-3" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editingId ? "Edit Crop" : "Add Crop"}
        description="Crops marked active appear in the operator's Add Batch crop dropdown."
        className="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="crop-name">Name</Label>
            <Input
              id="crop-name"
              value={form.name}
              onChange={update("name")}
              placeholder="e.g. Fazli Mango"
            />
            {errors.name && <p className="text-xs font-medium text-destructive">{errors.name}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="crop-category">Category</Label>
              <Select
                id="crop-category"
                value={form.category}
                onValueChange={(value) => setForm((prev) => ({ ...prev, category: value }))}
                options={CROP_CATEGORIES}
                placeholder="Select category"
              />
              {errors.category && (
                <p className="text-xs font-medium text-destructive">{errors.category}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="crop-season">Season</Label>
              <Input
                id="crop-season"
                value={form.season}
                onChange={update("season")}
                placeholder="e.g. Summer"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="crop-description">Description</Label>
            <Textarea
              id="crop-description"
              value={form.description}
              onChange={update("description")}
              placeholder="Short description about this crop"
            />
          </div>

          <ImageUpload
            label="Crop Image"
            value={form.image}
            onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
          />

          <div className="flex items-center justify-between rounded-md border border-border bg-surface-low px-3 py-2.5">
            <div>
              <Label htmlFor="crop-active">Active</Label>
              <p className="text-xs text-muted-foreground">
                Inactive crops cannot be used for new batches.
              </p>
            </div>
            <Switch
              id="crop-active"
              checked={form.isActive}
              onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add Crop"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this crop?"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently deleted. Crops used by any batch cannot be deleted — deactivate them instead.`
            : ""
        }
        confirmText="Delete Crop"
        onConfirm={handleDelete}
        loading={deleting}
        destructive
      />
    </div>
  );
}
