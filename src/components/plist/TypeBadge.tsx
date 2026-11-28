import type { PType } from "@/lib/plist";
import { cn } from "@/lib/utils";

export const TYPE_TEXT_TONE: Record<PType, string> = {
  string: "text-type-string",
  integer: "text-type-number",
  real: "text-type-number",
  boolean: "text-type-bool",
  date: "text-type-binary",
  data: "text-type-binary",
  uid: "text-type-binary",
  array: "text-type-container",
  dict: "text-type-container",
};

export const TYPE_PILL_TONE: Record<PType, string> = {
  string: "border-type-string/25 bg-type-string/10 text-type-string",
  integer: "border-type-number/25 bg-type-number/10 text-type-number",
  real: "border-type-number/25 bg-type-number/10 text-type-number",
  boolean: "border-type-bool/25 bg-type-bool/10 text-type-bool",
  date: "border-type-binary/25 bg-type-binary/10 text-type-binary",
  data: "border-type-binary/25 bg-type-binary/10 text-type-binary",
  uid: "border-type-binary/25 bg-type-binary/10 text-type-binary",
  array: "border-border/80 bg-surface-raised/80 text-type-container",
  dict: "border-border/80 bg-surface-raised/80 text-type-container",
};

export function TypeBadge({ type, className }: { type: PType; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none tracking-tight",
        TYPE_PILL_TONE[type],
        className,
      )}
    >
      {type}
    </span>
  );
}
