import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type FieldLabelProps = {
  htmlFor?: string;
  children: ReactNode;
  className?: string;
};

export function FieldLabel({ htmlFor, children, className }: FieldLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "text-xs font-medium uppercase tracking-wider text-zinc-400",
        className,
      )}
    >
      {children}
    </label>
  );
}
