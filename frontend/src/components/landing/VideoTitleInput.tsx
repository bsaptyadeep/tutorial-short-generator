"use client";

import { cn } from "@/lib/cn";
import { FieldLabel } from "@/components/ui/FieldLabel";

type VideoTitleInputProps = {
  value: string;
  onChange: (title: string) => void;
  className?: string;
};

export function VideoTitleInput({
  value,
  onChange,
  className,
}: VideoTitleInputProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <FieldLabel htmlFor="video-title">Video title</FieldLabel>
      <input
        id="video-title"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Fibonacci in 60 seconds — explained"
        maxLength={120}
        className="w-full rounded-lg border border-zinc-700/80 bg-zinc-900/90 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors hover:border-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
      />
      <p className="text-right text-xs text-zinc-600">{value.length}/120</p>
    </div>
  );
}
