"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FaCartShopping, FaLock, FaSpinner } from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import { DISTRICTS } from "@/constants/districts";
import { formatNumber, formatTaka } from "@/lib/format";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-destructive">{message}</p>;
}

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function OrderModal({ batch, user, onOpenChange, onStockChanged }) {
  const minOrderKg = Number(batch.minOrderKg) || 0;
  const availableKg = Number(batch.availableKg) || 0;
  const pricePerKg = Number(batch.pricePerKg) || 0;
  const deliveryCharge = Number(batch.deliveryCharge) || 0;

  const [form, setForm] = useState({
    phone: user?.phone || "",
    district: DISTRICTS.includes(user?.district) ? user.district : "",
    address: user?.address || "",
    quantity: String(minOrderKg > 0 ? minOrderKg : ""),
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const qtyNum = Number(form.quantity);
  const hasQty = form.quantity !== "" && Number.isFinite(qtyNum) && qtyNum > 0;
  const goodsAmount = hasQty ? roundMoney(qtyNum * pricePerKg) : 0;
  const totalAmount = hasQty ? roundMoney(goodsAmount + deliveryCharge) : null;

  function update(field) {
    return (e) => {
      const value = e.target.value;
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
      if (formError) setFormError("");
    };
  }

  function validate() {
    const next = {};
    const phone = form.phone.trim();
    if (!phone) next.phone = "Phone number is required";
    else if (!/^[0-9+\-\s()]{6,25}$/.test(phone)) next.phone = "Enter a valid phone number";
    if (!form.district) next.district = "Select your delivery district";
    if (!form.address.trim()) next.address = "Delivery address is required";

    if (form.quantity === "" || !Number.isFinite(qtyNum)) {
      next.quantity = "Quantity is required";
    } else if (!Number.isInteger(qtyNum)) {
      next.quantity = "Quantity must be a whole number of kg";
    } else if (qtyNum < minOrderKg) {
      next.quantity = `Minimum order for this harvest is ${minOrderKg} kg`;
    } else if (qtyNum > availableKg) {
      next.quantity = `Only ${formatNumber(availableKg)} kg is available`;
    }
    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      const data = await apiFetch("/api/orders", {
        method: "POST",
        body: {
          batchId: batch._id,
          quantityKg: qtyNum,
          buyerPhone: form.phone.trim(),
          deliveryDistrict: form.district,
          deliveryAddress: form.address.trim(),
        },
      });
      if (!data?.gatewayUrl) throw new Error("Payment gateway did not return a checkout link");
      toast.success("Order created. Redirecting to secure payment...");
      window.location.assign(data.gatewayUrl);
    } catch (err) {
      const message = err.message || "Could not start payment";
      setSubmitting(false);
      setFormError(message);
      toast.error(message);
      if (err.status === 400 || err.status === 404) onStockChanged?.();
    }
  }

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open && !submitting) onOpenChange(false);
      }}
      title="Pre-order Harvest"
      description="Reserve your share now and pay securely through SSLCommerz."
      className="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="rounded-md border border-border bg-surface-low p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Buyer details (from your account)
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="order-name">Full Name</Label>
              <Input id="order-name" value={user?.name || ""} readOnly disabled />
            </div>
            <div className="space-y-1">
              <Label htmlFor="order-email">Email</Label>
              <Input id="order-email" value={user?.email || ""} readOnly disabled />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="order-phone">Phone Number</Label>
            <Input
              id="order-phone"
              type="tel"
              value={form.phone}
              onChange={update("phone")}
              placeholder="e.g. 01712345678"
              disabled={submitting}
            />
            <FieldError message={errors.phone} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="order-district">Delivery District</Label>
            <Select
              id="order-district"
              value={form.district}
              onValueChange={(value) => {
                setForm((prev) => ({ ...prev, district: value }));
                setErrors((prev) => (prev.district ? { ...prev, district: undefined } : prev));
              }}
              options={DISTRICTS}
              placeholder="Select district"
              disabled={submitting}
            />
            <FieldError message={errors.district} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="order-address">Delivery Address</Label>
          <Textarea
            id="order-address"
            value={form.address}
            onChange={update("address")}
            placeholder="House, road, village/area, thana"
            disabled={submitting}
          />
          <FieldError message={errors.address} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="order-quantity">Quantity (kg)</Label>
          <div className="relative">
            <Input
              id="order-quantity"
              type="number"
              inputMode="numeric"
              min={minOrderKg}
              max={availableKg}
              step="1"
              value={form.quantity}
              onChange={update("quantity")}
              disabled={submitting}
              className="pr-10 tabular-nums"
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm font-semibold text-muted-foreground">
              kg
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Whole kg only · Minimum {formatNumber(minOrderKg)} kg · Up to{" "}
            {formatNumber(availableKg)} kg available
          </p>
          <FieldError message={errors.quantity} />
        </div>

        <div className="rounded-md border border-border bg-surface-low p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">
              {hasQty ? `${formatNumber(qtyNum)} kg` : "Quantity"} × {formatTaka(pricePerKg)}
            </span>
            <span className="font-semibold tabular-nums">
              {hasQty ? formatTaka(goodsAmount) : "—"}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Delivery charge</span>
            <span className="font-semibold tabular-nums">{formatTaka(deliveryCharge)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/80 pt-3">
            <div>
              <p className="font-bold">Total Payable</p>
              <p className="text-xs text-muted-foreground">Verified on the server before payment</p>
            </div>
            <span className="font-display text-xl font-bold tabular-nums text-primary">
              {totalAmount === null ? "—" : formatTaka(totalAmount)}
            </span>
          </div>
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-md bg-[#FEE2E2] px-3 py-2 text-sm font-semibold text-[#991B1B]"
          >
            {formError}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <FaSpinner className="h-4 w-4 animate-spin" />
              Redirecting to SSLCommerz...
            </>
          ) : (
            <>
              <FaLock className="h-4 w-4" />
              Continue to Payment
            </>
          )}
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <FaCartShopping className="h-3.5 w-3.5" />
          You will complete payment on SSLCommerz (bKash, Nagad, cards and more).
        </p>
      </form>
    </Modal>
  );
}
