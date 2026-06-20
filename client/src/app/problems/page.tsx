"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { DifficultyBadge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import type { Difficulty, ProblemSummary } from "@/types";
import { cn } from "@/lib/utils";

type Filters = {
  search: string;
  difficulty: "" | Difficulty;
  tag: string;
};

export default function ProblemsPage() {
  const [problems, setProblems] = React.useState<ProblemSummary[]>([]);
  const [tags, setTags] = React.useState<{ name: string; count: number }[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filters, setFilters] = React.useState<Filters>({
    search: "",
    difficulty: "",
    tag: "",
  });
  const [debouncedSearch, setDebouncedSearch] = React.useState("");

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 250);
    return () => clearTimeout(t);
  }, [filters.search]);

  React.useEffect(() => {
    api
      .get<{ tags: { name: string; count: number }[] }>("/api/problems/tags")
      .then((r) => setTags(r.tags))
      .catch(() => setTags([]));
  }, []);

  React.useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.difficulty) params.set("difficulty", filters.difficulty);
    if (filters.tag) params.set("tag", filters.tag);
    if (debouncedSearch) params.set("search", debouncedSearch);
    api
      .get<{ items: ProblemSummary[] }>(`/api/problems?${params.toString()}`)
      .then((r) => setProblems(r.items))
      .finally(() => setLoading(false));
  }, [filters.difficulty, filters.tag, debouncedSearch]);

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Problems</h1>
        <p className="text-muted-foreground">
          Pick a problem, write code, ship a solution.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Search</h3>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Find a problem"
                className="pl-8"
                value={filters.search}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, search: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Difficulty</h3>
            <div className="flex flex-col gap-1">
              {(["", "EASY", "MEDIUM", "HARD"] as const).map((d) => (
                <button
                  key={d || "ALL"}
                  onClick={() => setFilters((f) => ({ ...f, difficulty: d }))}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-left text-sm transition-colors",
                    filters.difficulty === d
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                  )}
                >
                  {d === "" ? "All" : d.charAt(0) + d.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Tags</h3>
            <div className="flex flex-wrap gap-1.5">
              <TagChip
                label="All"
                active={!filters.tag}
                onClick={() => setFilters((f) => ({ ...f, tag: "" }))}
              />
              {tags.map((t) => (
                <TagChip
                  key={t.name}
                  label={`${t.name} (${t.count})`}
                  active={filters.tag === t.name}
                  onClick={() => setFilters((f) => ({ ...f, tag: t.name }))}
                />
              ))}
            </div>
          </div>
        </aside>

        <section>
          {loading ? (
            <ProblemListSkeleton />
          ) : problems.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-12 text-center">
              <p className="text-muted-foreground">No problems match your filters.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-border/60 bg-card">
              <div className="grid grid-cols-[60px_1fr_120px_120px] gap-4 border-b border-border/60 bg-muted/30 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <div>#</div>
                <div>Title</div>
                <div>Difficulty</div>
                <div className="text-right">Acceptance</div>
              </div>
              {problems.map((p, i) => (
                <Link
                  key={p.id}
                  href={`/problems/${p.slug}`}
                  className="grid grid-cols-[60px_1fr_120px_120px] items-center gap-4 border-b border-border/40 px-4 py-3 text-sm transition-colors hover:bg-accent/50 last:border-b-0"
                >
                  <div className="font-mono text-muted-foreground">
                    {String(i + 1).padStart(3, "0")}
                  </div>
                  <div>
                    <div className="font-medium">{p.title}</div>
                    <div className="mt-0.5 flex flex-wrap gap-1">
                      {p.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <DifficultyBadge difficulty={p.difficulty} />
                  </div>
                  <div className="text-right text-muted-foreground">
                    {p.acceptance ? `${p.acceptance.toFixed(1)}%` : "—"}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function TagChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs transition-colors",
        active
          ? "border-primary/40 bg-primary/10 text-primary"
          : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}

function ProblemListSkeleton() {
  return (
    <div className="space-y-2 rounded-lg border border-border/60 bg-card p-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </div>
  );
}