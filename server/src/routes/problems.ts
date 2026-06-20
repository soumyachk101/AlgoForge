import { Hono } from "hono";
import { z } from "zod";
import { prisma } from "../config/database.js";

export const problemRoutes = new Hono();

const listQuery = z.object({
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  tag: z.string().optional(),
  search: z.string().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

problemRoutes.get("/", async (c) => {
  const parsed = listQuery.safeParse(c.req.query());
  if (!parsed.success) return c.json({ error: "Invalid query" }, 400);
  const { difficulty, tag, search, page, pageSize } = parsed.data;

  const where: Record<string, unknown> = {};
  if (difficulty) where.difficulty = difficulty;
  if (tag) where.tags = { has: tag };
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { slug: { contains: search.toLowerCase() } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.problem.findMany({
      where,
      orderBy: [{ difficulty: "asc" }, { createdAt: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        slug: true,
        title: true,
        difficulty: true,
        tags: true,
        acceptance: true,
        points: true,
      },
    }),
    prisma.problem.count({ where }),
  ]);

  return c.json({ items, total, page, pageSize });
});

problemRoutes.get("/tags", async (c) => {
  const probs = await prisma.problem.findMany({ select: { tags: true } });
  const tags = new Map<string, number>();
  for (const p of probs) for (const t of p.tags) tags.set(t, (tags.get(t) ?? 0) + 1);
  return c.json({
    tags: Array.from(tags.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
  });
});

problemRoutes.get("/:slug", async (c) => {
  const slug = c.req.param("slug");
  const p = await prisma.problem.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      difficulty: true,
      tags: true,
      description: true,
      constraints: true,
      examples: true,
      starterCode: true,
      timeLimitMs: true,
      memoryLimitMb: true,
      acceptance: true,
      points: true,
    },
  });
  if (!p) return c.json({ error: "Problem not found" }, 404);
  return c.json({ problem: p });
});