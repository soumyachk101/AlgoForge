import { Hono } from "hono";
import { prisma } from "../config/database.js";

export const statsRoutes = new Hono();

statsRoutes.get("/overview", async (c) => {
  const [users, problems, submissions, accepted] = await Promise.all([
    prisma.user.count(),
    prisma.problem.count(),
    prisma.submission.count(),
    prisma.submission.count({ where: { status: "ACCEPTED" } }),
  ]);
  return c.json({
    users,
    problems,
    submissions,
    accepted,
    acceptanceRate: submissions > 0 ? Math.round((accepted / submissions) * 1000) / 10 : 0,
  });
});

statsRoutes.get("/leaderboard", async (c) => {
  const limit = Math.min(100, Math.max(1, Number(c.req.query("limit")) || 10));
  const top = await prisma.user.findMany({
    orderBy: { rating: "desc" },
    take: limit,
    select: {
      id: true,
      username: true,
      name: true,
      avatarUrl: true,
      rating: true,
      _count: { select: { solvedProblems: true } },
    },
  });
  return c.json({
    items: top.map((u, i) => ({
      rank: i + 1,
      id: u.id,
      username: u.username,
      name: u.name,
      avatarUrl: u.avatarUrl,
      rating: u.rating,
      solved: u._count.solvedProblems,
    })),
  });
});