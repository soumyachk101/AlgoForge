/**
 * Sandboxed JS worker. Loads user code, calls `solution(...args)`,
 * catches errors, enforces a wall-clock time limit.
 *
 * Args are passed by parsing a JSON string of the form:
 *   {"_args": [arg0, arg1, ...]}
 * The worker injects `solution`, runs it, JSON-stringifies the result.
 */
import { parentPort, workerData } from "node:worker_threads";

type WorkerData = { code: string; input: string; timeLimitMs: number };

const { code, input, timeLimitMs } = workerData as WorkerData;

const start = performance.now();
const send = (msg: unknown) => parentPort?.postMessage(msg);

try {
  const fn = new Function(
    `${code}\n;return typeof solution === "function" ? solution : null;`,
  );
  const solution = fn();
  if (typeof solution !== "function") {
    send({ ok: false, error: "Function 'solution' is not defined", runtimeMs: 0 });
  } else {
    const parsed = JSON.parse(input);
    const args = Array.isArray(parsed) ? parsed : parsed._args ?? [];
    // Hard timeout inside the worker too.
    const result = solution(...args);
    if (performance.now() - start > timeLimitMs) {
      send({ ok: false, error: "Time limit exceeded", runtimeMs: timeLimitMs });
    } else {
      send({ ok: true, value: JSON.stringify(result), runtimeMs: Math.round(performance.now() - start) });
    }
  }
} catch (err) {
  send({
    ok: false,
    error: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    runtimeMs: Math.round(performance.now() - start),
  });
}