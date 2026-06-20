"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Calendar, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import { formatDate, initials } from "@/lib/utils";
import type { SubmissionSummary } from "@/types";

type Profile = {
  id: string;
  username: string;
  name: string | null;
  bio: string | null;
  rating: number;
  createdAt: string;
};

export default function ProfilePage() {
  const params = useParams<{ username: string }>();
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [subs, setSubs] = React.useState<SubmissionSummary[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // The /api/auth/me endpoint gives the current user. We don't have a
    // public-profile endpoint yet, but the leaderboard already exposes
    // username + rating. For now, show the leaderboard entry and recent
    // public submissions by slug.
    setLoading(true);
    Promise.all([
      api.get<{ items: { username: string; name: string | null; rating: number }[] }>(
        "/api/stats/leaderboard?limit=100",
      ),
      api.get<{ items: SubmissionSummary[] }>("/api/submissions/recent?limit=50"),
    ])
      .then(([board, recent]) => {
        const match = board.items.find((u) => u.username === params.username);
        if (match) {
          setProfile({
            id: match.username,
            username: match.username,
            name: match.name,
            bio: null,
            rating: match.rating,
            createdAt: new Date().toISOString(),
          });
        }
        setSubs(recent.items.filter((s) => s.user?.username === params.username));
      })
      .finally(() => setLoading(false));
  }, [params.username]);

  if (loading) {
    return (
      <div className="container py-10">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="mt-6 h-64 w-full" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-semibold">User not found</h1>
        <p className="mt-2 text-muted-foreground">
          We couldn't find a user named <code>{params.username}</code>.
        </p>
        <Link href="/leaderboard" className="mt-4 inline-block text-primary hover:underline">
          View leaderboard
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-primary/15 text-xl font-semibold text-primary">
            {initials(profile.name ?? profile.username)}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold tracking-tight">
              {profile.name ?? profile.username}
            </h1>
            <p className="text-muted-foreground">@{profile.username}</p>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> Joined {formatDate(profile.createdAt)}
              </span>
              <span>Rating: <span className="font-mono text-foreground">{profile.rating}</span></span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
        </CardHeader>
        <CardContent>
          {subs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No public submissions yet.</p>
          ) : (
            <div className="space-y-1">
              {subs.map((s) => (
                <Link
                  key={s.id}
                  href={`/submissions/${s.id}`}
                  className="grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent/50"
                >
                  <div className="min-w-0 truncate">
                    <span className="font-medium">{s.problem?.title ?? "—"}</span>
                  </div>
                  <StatusBadge status={s.status} />
                  <span className="text-xs text-muted-foreground">{s.language}</span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}