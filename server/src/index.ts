import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { loadEnv } from "./config/env.js";
import { errorHandler } from "./middleware/error.js";
import { authRoutes } from "./routes/auth.js";
import { problemRoutes } from "./routes/problems.js";
import { submissionRoutes } from "./routes/submissions.js";
import { statsRoutes } from "./routes/stats.js";

const env = loadEnv();

const app = new Hono();

app.use("*", logger());
app.use(
  "*",
  cors({
    origin: env.CLIENT_ORIGIN === "*" ? "*" : env.CLIENT_ORIGIN.split(","),
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  }),
);

app.get("/health", (c) =>
  c.json({ status: "ok", env: env.NODE_ENV, time: new Date().toISOString() }),
);

app.route("/api/auth", authRoutes);
app.route("/api/problems", problemRoutes);
app.route("/api/submissions", submissionRoutes);
app.route("/api/stats", statsRoutes);

app.notFound((c) => c.json({ error: "Not found", path: c.req.path }, 404));
app.onError(errorHandler);

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.log(`🚀 AlgoForge API ready at http://localhost:${info.port}`);
});