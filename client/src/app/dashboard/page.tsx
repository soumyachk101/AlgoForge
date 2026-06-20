"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, Flame, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/auth-provider";
import { api } from "@/lib/api-client";
import { relativeTime } from "@/lib/utils";
import type { SubmissionSummary } from "@/types";

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [subs, setSubs] = React.useState<SubmissionSummary[]>([]);
  const [stats, setStats] = React.useState<{
    accepted: number;
    total: number;
    solved: number;
  } | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?next=/dashboard");
      return;
    }
    Promise.all([
      api.get<{ items: SubmissionSummary[] }>("/api/submissions/me"),
      api.get<{ items: SubmissionSummary[] }>("/api/submissions/recent?limit=100"),
    ])
      .then(([mine, recent]) => {
        setSubs(mine.items);
        const solved = new Set(
          mine.items.filter((s) => s.status === "ACCEPTED").map((s) => s.problem?.slug),
        ).size;
        setStats({
          accepted: mine.items.filter((s) => s.status === "ACCEPTED").length,
          total: mine.items.length,
          solved,
        });
        // ignore `recent` (would be useful for global feed; left for future)
        void recent;
      })
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="container py-10">
        <Skeleton className="h-12 w-64" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user.username}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Your progress, all in one place.
          </p>
        </div>
        <Button asChild>
          <Link href="/problems">Find a problem</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <StatCard
          icon={<Target className="h-4 w-4" />}
          label="Solved"
          value={stats?.solved ?? 0}
        />
        <StatCard
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Accepted"
          value={stats?.accepted ?? 0}
        />
        <StatCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Submissions"
          value={stats?.total ?? 0}
        />
        <StatCard
          icon={<Award className="h-4 w-4" />}
          label="Rating"
          value={user.rating ?? 1200}
        />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent submissions</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </div>
            ) : subs.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-10 text-center">
                <Flame className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-3 text-sm text-muted-foreground">
                  No submissions yet — pick a problem to get started.
                </p>
                <Button asChild className="mt-4">
                  <Link href="/problems">Browse problems</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {subs.slice(0, 15).map((s) => (
                  <Link
                    key={s.id}
                    href={`/submissions/${s.id}`}
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent/50"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-medium">{s.problem?.title ?? "—"}</span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        {s.language}
                      </span>
                    </div>
                    <StatusBadge status={s.status} />
                    <span className="text-xs text-muted-foreground">
                      {relativeTime(s.createdAt)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Read the constraints first — they hint at the right approach.</p>
            <p>Trace through the smallest failing case before optimizing.</p>
            <p>Re-read your code without running it. Many bugs are obvious on paper.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
        </div>
        <div className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}