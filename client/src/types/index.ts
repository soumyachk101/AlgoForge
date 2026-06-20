export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export type ProblemSummary = {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  acceptance: number;
  points: number;
};

export type Problem = ProblemSummary & {
  description: string;
  constraints?: string | null;
  examples: { input: string; output: string; explanation?: string }[];
  starterCode: Record<string, string>;
  timeLimitMs: number;
  memoryLimitMb: number;
};

export type Language = "javascript" | "python";

export type SubmissionStatus =
  | "PENDING"
  | "RUNNING"
  | "ACCEPTED"
  | "WRONG_ANSWER"
  | "RUNTIME_ERROR"
  | "TIME_LIMIT_EXCEEDED"
  | "COMPILE_ERROR";

export type SubmissionSummary = {
  id: string;
  status: SubmissionStatus;
  language: string;
  runtimeMs: number | null;
  createdAt: string;
  user?: { id: string; username: string; name?: string | null; avatarUrl?: string | null };
  problem?: { slug: string; title: string; difficulty: Difficulty };
};

export type SubmissionDetail = SubmissionSummary & {
  userId: string;
  code: string;
  output?: string | null;
  error?: string | null;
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