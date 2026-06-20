/**
 * Code execution service.
 *
 * Production reality: running user-submitted JS in the same Node process
 * is unsafe. For a deployable demo we run code in an isolated worker thread
 * with a hard timeout. For real production deploy behind a firecracker/
 * gVisor sandbox or a hosted judge (Judge0 / Sphere Engine).
 */
import { Worker } from "node:worker_threads";
import { performance } from "node:perf_hooks";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export type RunResult = {
  passed: boolean;
  runtimeMs: number;
  memoryKb?: number;
  results: TestResult[];
  error?: string;
};

export type TestResult = {
  index: number;
  passed: boolean;
  actual?: string;
  expected: string;
  hidden: boolean;
  error?: string;
  runtimeMs: number;
};

type WorkerRequest = {
  code: string;
  input: string;
  timeLimitMs: number;
};
type WorkerResponse =
  | { ok: true; value: string; runtimeMs: number }
  | { ok: false; error: string; runtimeMs: number };

function runOneCase(
  code: string,
  input: string,
  timeLimitMs: number,
): Promise<WorkerResponse> {
  return new Promise((resolve) => {
    const workerPath = path.join(__dirname, "code-worker.js");
    let settled = false;
    const finish = (r: WorkerResponse) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve(r);
    };
    const timeout = setTimeout(
      () => finish({ ok: false, error: "Time limit exceeded", runtimeMs: timeLimitMs }),
      timeLimitMs + 250,
    );

    const worker = new Worker(workerPath, {
      workerData: { code, input, timeLimitMs } satisfies WorkerRequest,
    });

    worker.once("message", (msg: WorkerResponse) => finish(msg));
    worker.once("error", (err) =>
      finish({ ok: false, error: err.message, runtimeMs: 0 }),
    );
    worker.once("exit", (code) => {
      if (code !== 0 && !settled) {
        finish({ ok: false, error: `Worker stopped with exit code ${code}`, runtimeMs: 0 });
      }
    });
  });
}

export async function runSubmission(opts: {
  code: string;
  testCases: { input: string; expected: string; hidden?: boolean }[];
  timeLimitMs: number;
}): Promise<RunResult> {
  const start = performance.now();
  const results: TestResult[] = [];
  let maxRuntime = 0;
  let firstError: string | undefined;

  for (let i = 0; i < opts.testCases.length; i++) {
    const tc = opts.testCases[i];
    const res = await runOneCase(opts.code, tc.input, opts.timeLimitMs);
    maxRuntime = Math.max(maxRuntime, res.runtimeMs);

    if (!res.ok) {
      firstError ??= res.error;
      results.push({
        index: i,
        passed: false,
        expected: tc.expected,
        hidden: !!tc.hidden,
        error: res.error,
        runtimeMs: res.runtimeMs,
      });
      continue;
    }

    const passed = res.value === tc.expected;
    results.push({
      index: i,
      passed,
      actual: passed ? undefined : res.value,
      expected: tc.expected,
      hidden: !!tc.hidden,
      runtimeMs: res.runtimeMs,
    });
  }

  const passed = results.every((r) => r.passed) && !firstError;
  return {
    passed,
    runtimeMs: Math.round(performance.now() - start),
    results,
    error: firstError,
  };
}