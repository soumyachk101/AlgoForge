"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import { cn, relativeTime } from "@/lib/utils";
import type { SubmissionDetail, TestResult } from "@/types";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  { ssr: false, loading: () => <Skeleton className="h-full w-full" /> },
);

export default function SubmissionDetailPage() {
  const params = useParams<{ id: string }>();
  const [sub, setSub] = React.useState<SubmissionDetail | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api
      .get<{ submission: SubmissionDetail }>(`/api/submissions/${params.id}`)
      .then((r) => setSub(r.submission))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="container py-10">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="mt-4 h-72 w-full" />
      </div>
    );
  }
  if (!sub) {
    return <div className="container py-20 text-center">Submission not found.</div>;
  }

  let tests: TestResult[] = [];
  try {
    if (sub.output) tests = JSON.parse(sub.output) as TestResult[];
  } catch {
    /* */
  }

  return (
    <div className="container py-10">
      <Link
        href={sub.problem ? `/problems/${sub.problem.slug}` : "/dashboard"}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">
          {sub.problem?.title ?? "Submission"}
        </h1>
        <StatusBadge status={sub.status} />
        <span className="text-sm text-muted-foreground">· {sub.language}</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" /> {relativeTime(sub.createdAt)}
        </span>
        {sub.runtimeMs != null && (
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {sub.runtimeMs}ms
          </span>
        )}
        <span>
          by <Link href={`/profile/${sub.user.username}`} className="text-foreground hover:underline">@{sub.user.username}</Link>
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_minmax(0,1.1fr)]">
        <div className="space-y-4">
          {sub.error && (
            <Card>
              <CardHeader>
                <CardTitle>Error</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="max-h-72 overflow-auto rounded-md border border-hard/30 bg-hard/5 p-3 text-xs text-hard">
                  {sub.error}
                </pre>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Test results</CardTitle>
            </CardHeader>
            <CardContent>
              {tests.length === 0 ? (
                <p className="text-sm text-muted-foreground">No test results.</p>
              ) : (
                <div className="space-y-2">
                  {tests.map((r) => (
                    <div
                      key={r.index}
                      className={cn(
                        "rounded-md border p-3 text-sm",
                        r.passed ? "border-easy/30 bg-easy/5" : "border-hard/30 bg-hard/5",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-medium">Case {r.index + 1}</div>
                        <span className="text-xs text-muted-foreground">{r.runtimeMs}ms</span>
                      </div>
                      {r.error && (
                        <pre className="mt-2 max-h-32 overflow-auto rounded bg-background/50 p-2 text-xs text-hard">
                          {r.error}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="h-[600px]">
            <MonacoEditor
              height="100%"
              language={sub.language}
              value={sub.code}
              theme="vs-dark"
              options={{
                readOnly: true,
                minimap: { enabled: false },
                fontSize: 13,
                automaticLayout: true,
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}