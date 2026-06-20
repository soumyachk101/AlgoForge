import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { Context, MiddlewareHandler } from "hono";

const ALG = "HS256";
const ISSUER = "algoforge";
const AUDIENCE = "algoforge-client";
const TOKEN_TTL = "7d";

function getSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) {
    throw new Error("JWT_SECRET is missing or too short (need >= 16 chars)");
  }
  return new TextEncoder().encode(s);
}

export type SessionClaims = JWTPayload & {
  sub: string;
  email: string;
  username: string;
};

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signSession(claims: {
  userId: string;
  email: string;
  username: string;
}): Promise<string> {
  return new SignJWT({
    sub: claims.userId,
    email: claims.email,
    username: claims.username,
  })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime(TOKEN_TTL)
    .sign(getSecret());
}

export async function verifySession(token: string): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    if (typeof payload.sub !== "string" || typeof payload.email !== "string" || typeof payload.username !== "string") {
      return null;
    }
    return payload as SessionClaims;
  } catch {
    return null;
  }
}

export function extractBearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

export type AuthContext = {
  user: { id: string; email: string; username: string };
};

export const requireAuth: MiddlewareHandler<{ Variables: AuthContext }> = async (
  c,
  next,
) => {
  const token = extractBearerToken(c.req.header("authorization"));
  if (!token) return c.json({ error: "Missing bearer token" }, 401);

  const claims = await verifySession(token);
  if (!claims) return c.json({ error: "Invalid or expired token" }, 401);

  c.set("user", { id: claims.sub, email: claims.email, username: claims.username });
  await next();
};

export const optionalAuth: MiddlewareHandler<{ Variables: Partial<AuthContext> }> = async (
  c,
  next,
) => {
  const token = extractBearerToken(c.req.header("authorization"));
  if (token) {
    const claims = await verifySession(token);
    if (claims) {
      c.set("user", { id: claims.sub, email: claims.email, username: claims.username });
    }
  }
  await next();
};

export function currentUser(c: Context<{ Variables: AuthContext }>) {
  return c.get("user");
}