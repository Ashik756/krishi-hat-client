"use client";

import { useEffect, useRef, useState } from "react";
import {
  FaCamera,
  FaFloppyDisk,
  FaLock,
  FaSpinner,
  FaTrashCan,
  FaUser,
} from "react-icons/fa6";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { DISTRICTS } from "@/constants/districts";
import { RoleBadge } from "@/components/role-badge";
import { DashboardHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardAccess } from "@/components/layout/dashboard-access";

const ROLE_LABELS = {
  user: "User (Buyer)",
  operator: "Operator (Farmer Group)",
  admin: "Admin",
};

const PHONE_PATTERN = /^[0-9+\-\s()]{6,25}$/;

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-destructive">{message}</p>;
}

function profileToForm(profile) {
  return {
    name: profile?.name || "",
    image: profile?.image || "",
    phone: profile?.phone || "",
    district: profile?.district || "",
    address: profile?.address || "",
    farmName: profile?.farmName || "",
  };
}

function validate(form, isOperator) {
  const errors = {};
  const name = form.name.trim();
  if (!name) errors.name = "Full name is required";
  else if (name.length > 80) errors.name = "Full name must be 80 characters or fewer";

  const phone = form.phone.trim();
  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone = "Enter a valid phone number (6–25 digits, may include +, -, spaces)";
  }

  if (form.district && !DISTRICTS.includes(form.district)) {
    errors.district = "Select a valid district";
  }

  if (form.address.trim().length > 400) {
    errors.address = "Address must be 400 characters or fewer";
  }

  if (isOperator && !form.farmName.trim()) {
    errors.farmName = "Farm / Group name is required for operators";
  }
  if (isOperator && form.farmName.trim().length > 120) {
    errors.farmName = "Farm / Group name must be 120 characters or fewer";
  }

  return errors;
}

function ProfileSkeleton() {
  return (
    <div className="max-w-4xl space-y-6 rounded-lg border border-border/70 bg-white p-6 shadow-card sm:p-8">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-9 w-32 rounded-md" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        ))}
      </div>
      <Skeleton className="h-24 w-full rounded-md" />
    </div>
  );
}

export default function ProfilePage() {
  const { ready } = useDashboardAccess();
  const { data: session } = authClient.useSession();
  const sessionUser = session?.user;
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(() => profileToForm(null));
  const [initial, setInitial] = useState(() => profileToForm(null));
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    apiFetch("/api/users/me")
      .then((data) => {
        if (cancelled) return;
        const next = profileToForm(data);
        setProfile(data);
        setForm(next);
        setInitial(next);
        setLoadError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || "Could not load your profile");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey, ready]);

  function retry() {
    setLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  }

  async function handlePhotoFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const data = await apiFetch("/api/upload", { method: "POST", body });
      setForm((prev) => ({ ...prev, image: data.url }));
      toast.success("Photo uploaded — save your profile to apply it");
    } catch (err) {
      toast.error(err.message || "Photo upload failed");
    } finally {
      setUploading(false);
    }
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleDiscard() {
    setForm(initial);
    setErrors({});
    toast.info("Changes discarded");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const isOperator = profile?.role === "operator";
    const nextErrors = validate(form, isOperator);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        image: form.image.trim(),
        phone: form.phone.trim(),
        district: form.district,
        address: form.address.trim(),
      };
      if (isOperator) payload.farmName = form.farmName.trim();

      const updated = await apiFetch("/api/users/me", { method: "PATCH", body: payload });
      const next = profileToForm(updated);
      setProfile(updated);
      setForm(next);
      setInitial(next);
      setErrors({});
      // Refresh BetterAuth's session so the navbar, top bar and greeting show the new name/photo.
      authClient.$store.notify("$sessionSignal");
      toast.success("Profile updated");
    } catch (err) {
      if (err.data?.errors) setErrors(err.data.errors);
      toast.error(err.message || "Could not save your profile");
    } finally {
      setSaving(false);
    }
  }

  const isOperator = profile?.role === "operator";
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const displayProfile = {
    ...(profile || sessionUser || {}),
    name: form.name || profile?.name || sessionUser?.name,
    image: form.image,
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Profile Settings"
        subtitle="Update your contact details, delivery or pickup address, and cooperative information."
      />

      {loading ? (
        <ProfileSkeleton />
      ) : loadError && !profile ? (
        <div className="max-w-4xl rounded-lg border border-border/70 bg-white p-10 text-center shadow-card">
          <FaUser className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-3 text-xl font-bold">Unable to load your profile</h2>
          <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
          <Button onClick={retry} className="mt-4">
            Try Again
          </Button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="max-w-4xl rounded-lg border border-border/70 bg-white p-5 shadow-card sm:p-8"
        >
          {/* Photo section */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative h-20 w-20 shrink-0">
              {form.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.image}
                  alt="Profile preview"
                  className="h-20 w-20 rounded-full object-cover ring-2 ring-primary-container"
                />
              ) : (
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-container text-2xl font-bold text-on-primary-container ring-2 ring-primary-container">
                  {(form.name || "U")
                    .split(" ")
                    .filter(Boolean)
                    .map((word) => word[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase() || "U"}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold leading-tight">Profile Photo</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Shown on your harvest batch cards and order receipts. JPG, PNG, WEBP or GIF up to
                5MB.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoFile}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? (
                    <FaSpinner className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FaCamera className="h-3.5 w-3.5" />
                  )}
                  {uploading ? "Uploading..." : form.image ? "Change Photo" : "Upload Photo"}
                </Button>
                {form.image && !uploading && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => updateField("image", "")}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <FaTrashCan className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </div>

          <hr className="my-6 border-border/70 sm:my-8" />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Read-only fields */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="profile-email">Email Address</Label>
                <span className="text-xs font-medium text-muted-foreground">Read-only</span>
              </div>
              <div className="relative">
                <input
                  id="profile-email"
                  type="email"
                  value={profile?.email || ""}
                  readOnly
                  aria-readonly="true"
                  className="h-10 w-full cursor-not-allowed rounded-md border border-border bg-surface-container/70 px-3 pr-9 text-sm text-foreground/80 outline-none"
                />
                <FaLock className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="profile-role">Account Role</Label>
                <span className="text-xs font-medium text-muted-foreground">Read-only</span>
              </div>
              <div className="relative">
                <input
                  id="profile-role"
                  type="text"
                  value={ROLE_LABELS[profile?.role] || profile?.role || ""}
                  readOnly
                  aria-readonly="true"
                  className="h-10 w-full cursor-not-allowed rounded-md border border-border bg-surface-container/70 px-3 pr-9 text-sm text-foreground/80 outline-none"
                />
                <FaLock className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <RoleBadge role={profile?.role} />
                {profile?.role === "operator" && (
                  <span
                    className={
                      profile?.isVerified
                        ? "inline-flex rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-bold text-[#166534]"
                        : "inline-flex rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]"
                    }
                  >
                    {profile?.isVerified ? "Verified operator" : "Pending verification"}
                  </span>
                )}
              </div>
            </div>

            {/* Editable fields */}
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                maxLength={80}
                aria-invalid={!!errors.name}
              />
              <FieldError message={errors.name} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-phone">Phone Number</Label>
              <Input
                id="profile-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+880 1711-004820"
                autoComplete="tel"
                maxLength={30}
                aria-invalid={!!errors.phone}
              />
              <FieldError message={errors.phone} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-district">District</Label>
              <Select
                id="profile-district"
                options={DISTRICTS}
                value={form.district}
                onValueChange={(next) => updateField("district", next)}
                placeholder="Select your district"
              />
              <FieldError message={errors.district} />
            </div>

            {isOperator && (
              <div className="space-y-1.5">
                <Label htmlFor="profile-farm">Farm / Cooperative Name</Label>
                <Input
                  id="profile-farm"
                  value={form.farmName}
                  onChange={(e) => updateField("farmName", e.target.value)}
                  placeholder="e.g. Barendra Growers"
                  maxLength={120}
                  aria-invalid={!!errors.farmName}
                />
                <FieldError message={errors.farmName} />
              </div>
            )}

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="profile-address">Address</Label>
              <Textarea
                id="profile-address"
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
                placeholder="Village / Road, Ward, Upazila, District"
                rows={3}
                maxLength={400}
                aria-invalid={!!errors.address}
              />
              <FieldError message={errors.address} />
            </div>
          </div>

          <hr className="my-6 border-border/70 sm:my-8" />

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleDiscard}
              disabled={!dirty || saving}
            >
              Discard Changes
            </Button>
            <Button type="submit" disabled={!dirty || saving}>
              {saving ? (
                <FaSpinner className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FaFloppyDisk className="h-3.5 w-3.5" />
              )}
              {saving ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
