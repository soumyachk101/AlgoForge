import { Hono } from "hono";
import { z } from "zod";
import { prisma } from "../config/database.js";
import { currentUser, optionalAuth, requireAuth } from "../services/auth.js";
import { runSubmission } from "../services/code-execution.js";

export const submissionRoutes = new Hono();

const submitSchema = z.object({
  problemId: z.string().min(1),
  language: z.enum(["javascript", "python"]).default("javascript"),
  code: z.string().min(1).max(50_000),
});

submissionRoutes.post("/", requireAuth, async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "Invalid input" }, 400);
  const { problemId, language, code } = parsed.data;
  const user = currentUser(c);

  const problem = await prisma.problem.findUnique({
    where: { id: problemId },
    select: { id: true, testCases: true, timeLimitMs: true },
  });
  if (!problem) return c.json({ error: "Problem not found" }, 404);

  // Create the submission up-front so the UI gets an id immediately.
  const submission = await prisma.submission.create({
    data: { userId: user.id, problemId, language, code, status: "RUNNING" },
    select: { id: true, status: true, createdAt: true },
  });

  const testCases = (problem.testCases as { input: string; expected: string; hidden?: boolean }[]) ?? [];

  const result = await runSubmission({
    code,
    testCases,
    timeLimitMs: problem.timeLimitMs,
  });

  const status = result.passed
    ? "ACCEPTED"
    : result.error?.toLowerCase().includes("time limit")
    ? "TIME_LIMIT_EXCEEDED"
    : result.results.some((r) => r.error)
    ? "RUNTIME_ERROR"
    : "WRONG_ANSWER";

  const updated = await prisma.submission.update({
    where: { id: submission.id },
    data: {
      status,
      runtimeMs: result.runtimeMs,
      output: JSON.stringify(result.results),
      error: result.error ?? null,
    },
    select: {
      id: true,
      status: true,
      runtimeMs: true,
      output: true,
      error: true,
      createdAt: true,
      problemId: true,
      language: true,
    },
  });

  if (status === "ACCEPTED") {
    await prisma.solvedProblem.upsert({
      where: { userId_problemId: { userId: user.id, problemId } },
      update: { bestRuntimeMs: result.runtimeMs },
      create: { userId: user.id, problemId, bestRuntimeMs: result.runtimeMs },
    });
    await prisma.user.update({
      where: { id: user.id },
      data: { rating: { increment: 10 } },
    });
  }

  return c.json({ submission: updated });
});

submissionRoutes.get("/recent", optionalAuth, async (c) => {
  const limit = Math.min(50, Math.max(1, Number(c.req.query("limit")) || 20));
  const items = await prisma.submission.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      status: true,
      language: true,
      runtimeMs: true,
      createdAt: true,
      user: { select: { id: true, username: true, name: true, avatarUrl: true } },
      problem: { select: { slug: true, title: true, difficulty: true } },
    },
  });
  return c.json({ items });
});

submissionRoutes.get("/me", requireAuth, async (c) => {
  const u = currentUser(c);
  const items = await prisma.submission.findMany({
    where: { userId: u.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      status: true,
      language: true,
      runtimeMs: true,
      createdAt: true,
      problem: { select: { slug: true, title: true, difficulty: true } },
    },
  });
  return c.json({ items });
});

submissionRoutes.get("/:id", optionalAuth, async (c) => {
  const id = c.req.param("id");
  const sub = await prisma.submission.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      status: true,
      language: true,
      runtimeMs: true,
      code: true,
      output: true,
      error: true,
      createdAt: true,
      user: { select: { id: true, username: true, name: true, avatarUrl: true } },
      problem: { select: { slug: true, title: true, difficulty: true } },
    },
  });
  if (!sub) return c.json({ error: "Submission not found" }, 404);
  return c.json({ submission: sub });
});