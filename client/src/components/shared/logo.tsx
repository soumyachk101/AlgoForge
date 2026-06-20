import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-primary to-orange-500 text-primary-foreground shadow-sm">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m8 6-6 6 6 6" />
          <path d="m16 6 6 6-6 6" />
          <path d="m14 4-4 16" />
        </svg>
      </span>
      <span className="text-base">AlgoForge</span>
    </span>
  );
}