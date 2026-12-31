"use client";

import { useRef, useState } from "react";
import { FaArrowUpFromBracket, FaSpinner, FaTrashCan } from "react-icons/fa6";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Label } from "./ui/label";

export function ImageUpload({ value, onChange, label = "Image" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(e) {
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
      const form = new FormData();
      form.append("image", file);
      const data = await apiFetch("/api/upload", { method: "POST", body: form });
      onChange(data.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface-low">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-muted-foreground">No image</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-semibold hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? <FaSpinner className="h-4 w-4 animate-spin" /> : <FaArrowUpFromBracket className="h-4 w-4" />}
            {uploading ? "Uploading..." : value ? "Replace image" : "Upload image"}
          </button>
          {value && !uploading && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-semibold text-destructive hover:bg-surface-low"
            >
              <FaTrashCan className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">JPG, PNG, WEBP or GIF up to 5MB.</p>
    </div>
  );
}
