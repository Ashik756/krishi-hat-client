"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Button } from "./button";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  loading = false,
  destructive = false,
}) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <AlertDialog.Viewport className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <AlertDialog.Popup className="w-full max-w-md rounded-lg border border-border bg-white p-6 shadow-card outline-none transition-[transform,opacity] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <AlertDialog.Title className="text-2xl font-bold leading-tight">{title}</AlertDialog.Title>
            {description && (
              <AlertDialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
                {description}
              </AlertDialog.Description>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <AlertDialog.Close
                disabled={loading}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-primary bg-transparent px-5 text-sm font-bold text-primary transition-colors hover:bg-primary-container disabled:pointer-events-none disabled:opacity-50"
              >
                {cancelText}
              </AlertDialog.Close>
              <Button
                variant={destructive ? "destructive" : "default"}
                onClick={onConfirm}
                disabled={loading}
              >
                {loading ? "Please wait..." : confirmText}
              </Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
