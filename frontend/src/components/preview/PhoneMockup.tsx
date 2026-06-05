import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type PhoneMockupProps = {
  children: ReactNode;
  className?: string;
  label?: string;
};

/**
 * iPhone-style device frame for 9:16 Shorts preview.
 */
export function PhoneMockup({ children, className, label = "Shorts preview" }: PhoneMockupProps) {
  return (
    <div
      className={cn("relative mx-auto w-full max-w-[260px]", className)}
      role="img"
      aria-label={label}
    >
      <div className="relative rounded-[2.75rem] bg-gradient-to-b from-zinc-700 to-zinc-900 p-[3px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.08]">
        <div className="relative rounded-[2.5rem] bg-zinc-950 p-1.5">
          <div className="pointer-events-none absolute left-1/2 top-3 z-20 h-[22px] w-[88px] -translate-x-1/2 rounded-full bg-black shadow-inner" />
          <div className="relative overflow-hidden rounded-[2.1rem] bg-black">
            {children}
          </div>
          <div className="pointer-events-none absolute bottom-2 left-1/2 z-20 h-1 w-[100px] -translate-x-1/2 rounded-full bg-zinc-600/90" />
        </div>
      </div>
      <div
        className="pointer-events-none absolute -right-1 top-[28%] h-12 w-[3px] rounded-r-sm bg-zinc-700"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-1 top-[22%] h-8 w-[3px] rounded-l-sm bg-zinc-700"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-1 top-[34%] h-14 w-[3px] rounded-l-sm bg-zinc-700"
        aria-hidden
      />
    </div>
  );
}
