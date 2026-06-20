"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Check, CheckCircle2, ChevronRight, Clock, MemoryStick, Play, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DifficultyBadge, StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { api, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { Language, Problem, SubmissionStatus, TestResult } from "@/types";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

// Monaco is client-only — load it dynamically.
const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  { ssr: false, loading: () => <Skeleton className="h-full w-full" /> },
);

const LANG_OPTIONS: { value: Language; label: string; monaco: string }[] = [
  { value: "javascript", label: "JavaScript", monaco: "javascript" },
  { value: "python", label: "Python", monaco: "python" },
];

type SubmissionResult = {
  id: string;
  status: SubmissionStatus;
  runtimeMs: number | null;
  output: string | null;
  error: string | null;
};

export default function ProblemPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [problem, setProblem] = React.useState<Problem | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [language, setLanguage] = React.useState<Language>("javascript");
  const [code, setCode] = React.useState<string>("");
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<SubmissionResult | null>(null);

  React.useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get<{ problem: Problem }>(`/api/problems/${params.slug}`)
      .then((r) => {
        if (!mounted) return;
        setProblem(r.problem);
        setCode(r.problem.starterCode?.javascript ?? "");
      })
      .catch(() => toast.error("Could not load problem"))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [params.slug]);

  React.useEffect(() => {
    if (!problem) return;
    setCode(problem.starterCode?.[language] ?? "");
    setResult(null);
  }, [language, problem]);

  const handleSubmit = async () => {
    if (!problem) return;
    if (!user) {
      router.push(`/login?next=/problems/${problem.slug}`);
      return;
    }
    setSubmitting(true);
    setResult(null);
    try {
      const res = await api.post<{ submission: SubmissionResult }>(
        "/api/submissions",
        { problemId: problem.id, language, code },
      );
      setResult(res.submission);
      if (res.submission.status === "ACCEPTED") {
        toast.success("Accepted — nice work!");
      } else {
        toast.error(`Submission ${res.submission.status.toLowerCase().replace("_", " ")}`);
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Submission failed";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (!problem) return;
    setCode(problem.starterCode?.[language] ?? "");
    setResult(null);
  };

  if (loading || !problem) {
    return (
      <div className="container py-10">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="mt-4 h-72 w-full" />
      </div>
    );
  }

  return (
    <div className="container grid gap-6 py-6 lg:grid-cols-[1fr_minmax(0,1.1fr)]">
      <section className="space-y-4">
        <nav className="flex items-center gap-1 text-sm text-muted-foreground">
          <Link href="/problems" className="hover:text-foreground">Problems</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">{problem.title}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{problem.title}</h1>
          <DifficultyBadge difficulty={problem.difficulty} />
          <div className="ml-auto flex flex-wrap gap-1.5">
            {problem.tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-border bg-background px-2 py-0.5 text-xs text-muted-foreground"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <Card className="p-6">
          <article className="prose prose-invert max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
              {problem.description}
            </pre>

            {problem.constraints && (
              <>
                <h3 className="mt-6 text-base font-semibold">Constraints</h3>
                <pre className="whitespace-pre-wrap font-sans text-sm">
                  {problem.constraints}
                </pre>
              </>
            )}

            <h3 className="mt-6 text-base font-semibold">Examples</h3>
            {problem.examples.map((ex, i) => (
              <div key={i} className="mt-3 space-y-1 rounded-md border border-border/60 bg-muted/30 p-3 text-sm">
                <div>
                  <span className="font-semibold text-muted-foreground">Input: </span>
                  <code className="rounded bg-background px-1">{ex.input}</code>
                </div>
                <div>
                  <span className="font-semibold text-muted-foreground">Output: </span>
                  <code className="rounded bg-background px-1">{ex.output}</code>
                </div>
                {ex.explanation && (
                  <div className="text-muted-foreground">
                    <span className="font-semibold">Explanation: </span>
                    {ex.explanation}
                  </div>
                )}
              </div>
            ))}
          </article>
        </Card>

        <ResultPanel result={result} />
      </section>

      <section className="flex h-[calc(100vh-7rem)] min-h-[600px] flex-col rounded-xl border border-border/60 bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
          <Tabs value={language} onValueChange={(v) => setLanguage(v as Language)}>
            <TabsList>
              {LANG_OPTIONS.map((l) => (
                <TabsTrigger key={l.value} value={l.value}>
                  {l.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {problem.timeLimitMs}ms
            </span>
            <span className="flex items-center gap-1">
              <MemoryStick className="h-3.5 w-3.5" />
              {problem.memoryLimitMb}MB
            </span>
          </div>
        </div>
        <div className="relative flex-1">
          <MonacoEditor
            height="100%"
            language={LANG_OPTIONS.find((l) => l.value === language)?.monaco}
            value={code}
            onChange={(v) => setCode(v ?? "")}
            theme="vs-dark"
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              fontLigatures: true,
              tabSize: 2,
              padding: { top: 16 },
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border/60 bg-muted/30 px-3 py-2">
          <Button variant="ghost" size="sm" onClick={handleReset} className="gap-1">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {user ? `Signed in as ${user.username}` : "Sign in to submit"}
            </span>
            <Button onClick={handleSubmit} disabled={submitting} size="sm" className="gap-1.5">
              {submitting ? (
                <>Running…</>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Submit
                </>
              )}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function ResultPanel({ result }: { result: SubmissionResult | null }) {
  if (!result) return null;
  let testResults: TestResult[] = [];
  try {
    if (result.output) testResults = JSON.parse(result.output) as TestResult[];
  } catch {
    /* ignore */
  }

  const passed = result.status === "ACCEPTED";
  return (
    <Card className={cn("p-5", passed ? "border-easy/40" : "border-hard/40")}>
      <div className="flex items-center gap-3">
        {passed ? (
          <CheckCircle2 className="h-6 w-6 text-easy" />
        ) : (
          <X className="h-6 w-6 text-hard" />
        )}
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">{passed ? "Accepted" : result.status.replace("_", " ")}</h3>
            <StatusBadge status={result.status} />
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {result.runtimeMs != null && <>Runtime: {result.runtimeMs}ms · </>}
            {testResults.length > 0 && (
              <>
                {testResults.filter((r) => r.passed).length}/{testResults.length} test cases
              </>
            )}
          </div>
        </div>
      </div>

      {result.error && (
        <pre className="mt-4 max-h-48 overflow-auto rounded-md border border-hard/30 bg-hard/5 p-3 text-xs text-hard">
          {result.error}
        </pre>
      )}

      {testResults.length > 0 && (
        <div className="mt-4 space-y-2">
          {testResults.map((r) => (
            <div
              key={r.index}
              className={cn(
                "rounded-md border p-3 text-sm",
                r.passed
                  ? "border-easy/30 bg-easy/5"
                  : "border-hard/30 bg-hard/5",
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-medium">
                  {r.passed ? (
                    <Check className="h-4 w-4 text-easy" />
                  ) : (
                    <X className="h-4 w-4 text-hard" />
                  )}
                  Case {r.index + 1}
                  {r.hidden && (
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                      hidden
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">{r.runtimeMs}ms</span>
              </div>
              {r.error && (
                <pre className="mt-2 max-h-32 overflow-auto rounded bg-background/50 p-2 text-xs text-hard">
                  {r.error}
                </pre>
              )}
              {!r.passed && !r.hidden && r.actual !== undefined && (
                <div className="mt-2 grid gap-1 text-xs">
                  <div>
                    <span className="text-muted-foreground">Expected: </span>
                    <code>{r.expected}</code>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Actual: </span>
                    <code className="text-hard">{r.actual}</code>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}