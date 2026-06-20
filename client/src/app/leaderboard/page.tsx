"use client";

import * as React from "react";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api-client";
import { initials } from "@/lib/utils";

type Leader = {
  rank: number;
  id: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  rating: number;
  solved: number;
};

export default function LeaderboardPage() {
  const [items, setItems] = React.useState<Leader[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api
      .get<{ items: Leader[] }>("/api/stats/leaderboard?limit=50")
      .then((r) => setItems(r.items))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container py-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <Trophy className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
          <p className="text-muted-foreground">Top engineers on AlgoForge.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 50</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-12 text-center">
              <p className="text-muted-foreground">No rankings yet. Be the first.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-md border border-border/60">
              <div className="grid grid-cols-[60px_1fr_120px_100px] gap-3 border-b border-border/60 bg-muted/30 px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <div>Rank</div>
                <div>User</div>
                <div className="text-right">Rating</div>
                <div className="text-right">Solved</div>
              </div>
              {items.map((u) => (
                <Link
                  key={u.id}
                  href={`/profile/${u.username}`}
                  className="grid grid-cols-[60px_1fr_120px_100px] items-center gap-3 border-b border-border/40 px-4 py-3 text-sm transition-colors hover:bg-accent/50 last:border-b-0"
                >
                  <div className="font-mono text-muted-foreground">
                    {String(u.rank).padStart(2, "0")}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="grid h-7 w-7 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                      {initials(u.name ?? u.username)}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-medium">{u.username}</div>
                      {u.name && (
                        <div className="truncate text-xs text-muted-foreground">{u.name}</div>
                      )}
                    </div>
                  </div>
                  <div className="text-right font-mono text-sm">{u.rating}</div>
                  <div className="text-right text-muted-foreground">{u.solved}</div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}