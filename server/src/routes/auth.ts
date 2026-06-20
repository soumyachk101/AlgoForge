import { Hono } from "hono";
import { setCookie, deleteCookie } from "hono/cookie";
import { z } from "zod";
import { prisma } from "../config/database.js";
import {
  hashPassword,
  signSession,
  verifyPassword,
  currentUser,
  requireAuth,
} from "../services/auth.js";

export const authRoutes = new Hono();

const registerSchema = z.object({
  email: z.string().email().max(255),
  username: z
    .string()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_-]+$/, "Username may only contain letters, numbers, '_' and '-'"),
  password: z.string().min(8).max(128),
  name: z.string().max(80).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function cookieOpts() {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure,
    sameSite: "Lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

authRoutes.post("/register", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input", details: parsed.error.flatten() }, 400);
  }
  const { email, username, password, name } = parsed.data;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { id: true, email: true, username: true },
  });
  if (existing) {
    const field = existing.email === email ? "email" : "username";
    return c.json({ error: `An account with that ${field} already exists` }, 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, username, passwordHash, name: name ?? null },
    select: { id: true, email: true, username: true, name: true, createdAt: true },
  });
  const token = await signSession({ userId: user.id, email: user.email, username: user.username });
  setCookie(c, "af_token", token, cookieOpts());
  return c.json({ user, token }, 201);
});

authRoutes.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input" }, 400);
  }
  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, username: true, name: true, passwordHash: true, createdAt: true },
  });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return c.json({ error: "Invalid email or password" }, 401);
  }
  const { passwordHash: _ph, ...safe } = user;
  const token = await signSession({ userId: user.id, email: user.email, username: user.username });
  setCookie(c, "af_token", token, cookieOpts());
  return c.json({ user: safe, token });
});

authRoutes.post("/logout", (c) => {
  deleteCookie(c, "af_token", { path: "/" });
  return c.json({ ok: true });
});

authRoutes.get("/me", requireAuth, async (c) => {
  const u = currentUser(c);
  const user = await prisma.user.findUnique({
    where: { id: u.id },
    select: {
      id: true,
      email: true,
      username: true,
      name: true,
      avatarUrl: true,
      bio: true,
      rating: true,
      createdAt: true,
    },
  });
  if (!user) return c.json({ error: "User not found" }, 404);
  return c.json({ user });
});