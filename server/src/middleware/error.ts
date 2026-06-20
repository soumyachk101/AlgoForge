import type { Context } from "hono";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

export function errorHandler(err: Error, c: Context) {
  if (err instanceof ZodError) {
    return c.json({ error: "Invalid input", details: err.flatten() }, 400);
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return c.json({ error: "Resource already exists" }, 409);
    }
    if (err.code === "P2025") {
      return c.json({ error: "Resource not found" }, 404);
    }
  }
  console.error("[unhandled]", err);
  return c.json(
    {
      error:
        process.env.NODE_ENV === "production"
          ? "Internal server error"
          : err.message,
    },
    500,
  );
}