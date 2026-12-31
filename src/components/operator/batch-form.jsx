"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { DISTRICTS } from "@/constants/districts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/image-upload";

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-destructive">{message}</p>;
}

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

const EMPTY_FORM = {
  cropId: "",
  title: "",
  description: "",
  image: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrderKg: "",
  deliveryCharge: "",
};

export function BatchForm({ crops = [], initialBatch = null, user, onSaved, onCancel }) {
  const isEdit = !!initialBatch;
  const soldKg = isEdit ? Math.max(0, initialBatch.totalKg - initialBatch.availableKg) : 0;

  const [form, setForm] = useState(() => ({
    cropId: initialBatch?.cropId || "",
    title: initialBatch?.title || "",
    description: initialBatch?.description || "",
    image: initialBatch?.image || "",
    district: initialBatch?.district || "",
    harvestDate: toDateInput(initialBatch?.harvestDate),
    totalKg: initialBatch?.totalKg ?? "",
    pricePerKg: initialBatch?.pricePerKg ?? "",
    minOrderKg: initialBatch?.minOrderKg ?? "",
    deliveryCharge: initialBatch?.deliveryCharge ?? "",
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const cropOptions = crops.map((crop) => ({ value: crop._id, label: crop.name }));
  if (isEdit && form.cropId && !cropOptions.some((option) => option.value === form.cropId)) {
    cropOptions.push({ value: form.cropId, label: `${initialBatch.cropName} (inactive)` });
  }

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function validate() {
    const next = {};
    if (!form.cropId) next.cropId = "Select a crop";
    if (!form.title.trim()) next.title = "Title is required";
    if (!form.description.trim()) next.description = "Description is required";
    if (!form.image) next.image = "Upload a batch image";
    if (!form.district) next.district = "Select a district";
    if (!form.harvestDate) next.harvestDate = "Harvest date is required";
    else if (new Date(form.harvestDate).getTime() <= Date.now()) {
      next.harvestDate = "Harvest date must be a future date";
    }

    const totalKg = Number(form.totalKg);
    if (!Number.isFinite(totalKg) || totalKg <= 0) next.totalKg = "Enter a positive number";
    else if (isEdit && totalKg < soldKg) {
      next.totalKg = `Cannot be lower than ${soldKg} kg already sold`;
    }
    if (!Number.isFinite(Number(form.pricePerKg)) || Number(form.pricePerKg) <= 0) {
      next.pricePerKg = "Enter a positive price";
    }
    if (!Number.isFinite(Number(form.minOrderKg)) || Number(form.minOrderKg) <= 0) {
      next.minOrderKg = "Enter a positive minimum";
    }
    const delivery = Number(form.deliveryCharge);
    if (!Number.isFinite(delivery) || delivery < 0) {
      next.deliveryCharge = "Enter 0 or a positive amount";
    }
    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        cropId: form.cropId,
        title: form.title.trim(),
        description: form.description.trim(),
        image: form.image,
        district: form.district,
        harvestDate: form.harvestDate,
        totalKg: Number(form.totalKg),
        pricePerKg: Number(form.pricePerKg),
        minOrderKg: Number(form.minOrderKg),
        deliveryCharge: Number(form.deliveryCharge),
      };
      const saved = isEdit
        ? await apiFetch(`/api/batches/${initialBatch._id}`, { method: "PATCH", body: payload })
        : await apiFetch("/api/batches", { method: "POST", body: payload });
      toast.success(isEdit ? "Batch updated" : "Batch created");
      if (!isEdit) {
        setForm(EMPTY_FORM);
        setErrors({});
      }
      onSaved?.(saved);
    } catch (err) {
      toast.error(err.message || "Could not save batch");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="rounded-md border border-border bg-surface-low p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Operator details (from your account)
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="op-name">Operator Name</Label>
            <Input id="op-name" value={user?.name || ""} disabled readOnly />
          </div>
          <div className="space-y-1">
            <Label htmlFor="op-farm">Farm / Group Name</Label>
            <Input id="op-farm" value={user?.farmName || ""} disabled readOnly />
          </div>
          <div className="space-y-1">
            <Label htmlFor="op-email">Email</Label>
            <Input id="op-email" value={user?.email || ""} disabled readOnly />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="batch-crop">Crop</Label>
        <Select
          id="batch-crop"
          value={form.cropId}
          onValueChange={(value) => setForm((prev) => ({ ...prev, cropId: value }))}
          options={cropOptions}
          placeholder="Select an active crop"
        />
        <FieldError message={errors.cropId} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="batch-title">Batch Title</Label>
        <Input
          id="batch-title"
          value={form.title}
          onChange={update("title")}
          placeholder="e.g. Fazli Mango Harvest — Rajshahi"
        />
        <FieldError message={errors.title} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="batch-description">Description</Label>
        <Textarea
          id="batch-description"
          value={form.description}
          onChange={update("description")}
          placeholder="Tell buyers about the harvest, ripeness and delivery plan"
        />
        <FieldError message={errors.description} />
      </div>

      <div className="space-y-1.5">
        <ImageUpload
          label="Batch Image"
          value={form.image}
          onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
        />
        <FieldError message={errors.image} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="batch-district">District</Label>
          <Select
            id="batch-district"
            value={form.district}
            onValueChange={(value) => setForm((prev) => ({ ...prev, district: value }))}
            options={DISTRICTS}
            placeholder="Select district"
          />
          <FieldError message={errors.district} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="batch-date">Harvest Date</Label>
          <Input
            id="batch-date"
            type="date"
            value={form.harvestDate}
            onChange={update("harvestDate")}
          />
          <FieldError message={errors.harvestDate} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="batch-total">Total Kg</Label>
          <Input
            id="batch-total"
            type="number"
            min="1"
            step="1"
            value={form.totalKg}
            onChange={update("totalKg")}
            placeholder="e.g. 500"
          />
          {isEdit && soldKg > 0 && (
            <p className="text-xs text-muted-foreground">
              {soldKg} kg already sold — total cannot be lower than this.
            </p>
          )}
          <FieldError message={errors.totalKg} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="batch-price">Price per Kg (৳)</Label>
          <Input
            id="batch-price"
            type="number"
            min="1"
            step="1"
            value={form.pricePerKg}
            onChange={update("pricePerKg")}
            placeholder="e.g. 120"
          />
          <FieldError message={errors.pricePerKg} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="batch-min">Minimum Order (kg)</Label>
          <Input
            id="batch-min"
            type="number"
            min="1"
            step="1"
            value={form.minOrderKg}
            onChange={update("minOrderKg")}
            placeholder="e.g. 2"
          />
          <FieldError message={errors.minOrderKg} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="batch-delivery">Delivery Charge (৳)</Label>
          <Input
            id="batch-delivery"
            type="number"
            min="0"
            step="1"
            value={form.deliveryCharge}
            onChange={update("deliveryCharge")}
            placeholder="e.g. 60"
          />
          <FieldError message={errors.deliveryCharge} />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Batch"}
        </Button>
      </div>
    </form>
  );
}
