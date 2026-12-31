"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import { FaCheck, FaChevronDown } from "react-icons/fa6";
import { cn } from "@/lib/utils";

// options: [{ value, label }] or string[]
export function Select({ value, onValueChange, options = [], placeholder = "Select", id, className, disabled }) {
  const items = options.map((option) =>
    typeof option === "string" ? { value: option, label: option } : option,
  );

  return (
    <BaseSelect.Root
      items={items}
      value={value || null}
      onValueChange={(next) => onValueChange?.(next ?? "")}
      disabled={disabled}
    >
      <BaseSelect.Trigger
        id={id}
        className={cn(
          "flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-white px-3 py-2 text-left text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50",
          className,
        )}
      >
        <BaseSelect.Value placeholder={<span className="text-muted-foreground">{placeholder}</span>} />
        <BaseSelect.Icon>
          <FaChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>

      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50">
          <BaseSelect.Popup className="max-h-64 min-w-[var(--anchor-width)] origin-[var(--transform-origin)] overflow-y-auto rounded-md border border-border bg-white p-1 shadow-card outline-none transition-[transform,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            {items.map((item) => (
              <BaseSelect.Item
                key={item.value}
                value={item.value}
                className="flex cursor-pointer select-none items-center justify-between gap-3 rounded-sm px-2.5 py-2 text-sm outline-none data-highlighted:bg-surface-low data-selected:font-semibold data-selected:text-primary"
              >
                <BaseSelect.ItemText>{item.label}</BaseSelect.ItemText>
                <BaseSelect.ItemIndicator>
                  <FaCheck className="h-3.5 w-3.5 text-primary" />
                </BaseSelect.ItemIndicator>
              </BaseSelect.Item>
            ))}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
