"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { FaXmark } from "react-icons/fa6";
import { cn } from "@/lib/utils";

export function Modal({ open, onOpenChange, title, description, children, className }) {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <BaseDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <BaseDialog.Popup
            className={cn(
              "max-h-[90vh] w-full max-w-lg origin-[var(--transform-origin)] overflow-y-auto rounded-lg border border-border bg-white p-6 shadow-card outline-none transition-[transform,opacity] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
              className,
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <BaseDialog.Title className="text-2xl font-bold leading-tight">{title}</BaseDialog.Title>
                {description && (
                  <BaseDialog.Description className="mt-1 text-sm text-muted-foreground">
                    {description}
                  </BaseDialog.Description>
                )}
              </div>
              <BaseDialog.Close
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-surface-low"
              >
                <FaXmark className="h-4 w-4" />
              </BaseDialog.Close>
            </div>
            <div className="mt-5">{children}</div>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
