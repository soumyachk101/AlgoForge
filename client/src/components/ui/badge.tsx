import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types";

const map: Record<Difficulty, { label: string; classes: string }> = {
  EASY: {
    label: "Easy",
    classes: "bg-easy/10 text-easy border-easy/30",
  },
  MEDIUM: {
    label: "Medium",
    classes: "bg-medium/10 text-medium border-medium/30",
  },
  HARD: {
    label: "Hard",
    classes: "bg-hard/10 text-hard border-hard/30",
  },
};

export function DifficultyBadge({
  difficulty,
  className,
}: {
  difficulty: Difficulty;
  className?: string;
}) {
  const { label, classes } = map[difficulty];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        classes,
        className,
      )}
    >
      {label}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACCEPTED: "bg-easy/10 text-easy border-easy/30",
    WRONG_ANSWER: "bg-hard/10 text-hard border-hard/30",
    RUNTIME_ERROR: "bg-hard/10 text-hard border-hard/30",
    TIME_LIMIT_EXCEEDED: "bg-medium/10 text-medium border-medium/30",
    COMPILE_ERROR: "bg-medium/10 text-medium border-medium/30",
    PENDING: "bg-muted text-muted-foreground border-border",
    RUNNING: "bg-primary/10 text-primary border-primary/30",
  };
  const label = status
    .toLowerCase()
    .split("_")
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(" ");
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        map[status] ?? "bg-muted text-muted-foreground border-border",
      )}
    >
      {label}
    </span>
  );
}