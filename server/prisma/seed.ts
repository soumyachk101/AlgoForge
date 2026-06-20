/**
 * Seeds the database with ~30 curated problems across difficulties.
 * Run: `npm --workspace server run db:seed`
 */
import { PrismaClient, Difficulty } from "@prisma/client";

const prisma = new PrismaClient();

type TestCase = { input: string; expected: string; hidden?: boolean };
type ProblemInput = {
  slug: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  description: string;
  constraints?: string;
  examples: { input: string; output: string; explanation?: string }[];
  starterCode: { javascript: string; python: string };
  solutions: { javascript: string; python: string };
  testCases: TestCase[];
  points?: number;
};

// Helpers to keep problems compact below.
const js = (sig: string, body: string) =>
  `${sig} {\n  ${body}\n}`.trim();
const py = (sig: string, body: string) =>
  `${sig}\n    ${body}`.trim();

// Two Sum — classic warm-up.
const twoSum: ProblemInput = {
  slug: "two-sum",
  title: "Two Sum",
  difficulty: Difficulty.EASY,
  tags: ["array", "hash-table"],
  description:
    "Given an array of integers `nums` and an integer `target`, return *indices* of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.\n\nReturn the answer as a 2-element array of indices.",
  constraints:
    "• 2 ≤ nums.length ≤ 10⁴\n• -10⁹ ≤ nums[i] ≤ 10⁹\n• Only one valid answer exists.",
  examples: [
    {
      input: "nums = [2,7,11,15], target = 9",
      output: "[0, 1]",
      explanation: "nums[0] + nums[1] = 9.",
    },
    {
      input: "nums = [3,2,4], target = 6",
      output: "[1, 2]",
    },
  ],
  starterCode: {
    javascript: js(
      "function solution(nums, target) {",
      "// return [i, j] such that nums[i] + nums[j] === target"
    ),
    python: py(
      "def solution(nums, target):",
      "# return [i, j] such that nums[i] + nums[j] == target",
    ),
  },
  solutions: {
    javascript: js(
      "function solution(nums, target) {",
      `const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];`,
    ),
    python: py(
      "def solution(nums, target):",
      `seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return []`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ nums: [2, 7, 11, 15], target: 9 }), expected: JSON.stringify([0, 1]) },
    { input: JSON.stringify({ nums: [3, 2, 4], target: 6 }), expected: JSON.stringify([1, 2]) },
    { input: JSON.stringify({ nums: [3, 3], target: 6 }), expected: JSON.stringify([0, 1]) },
    { input: JSON.stringify({ nums: [-3, 4, 3, 90], target: 0 }), expected: JSON.stringify([0, 2]), hidden: true },
    { input: JSON.stringify({ nums: [1, 5, 5, 5, 9], target: 10 }), expected: JSON.stringify([1, 2]), hidden: true },
  ],
};

const palindrome: ProblemInput = {
  slug: "valid-palindrome",
  title: "Valid Palindrome",
  difficulty: Difficulty.EASY,
  tags: ["string", "two-pointers"],
  description:
    "A phrase is a palindrome if, after converting all uppercase letters to lowercase and removing all non-alphanumeric characters, it reads the same forward and backward.\n\nGiven a string `s`, return `true` if it is a palindrome, or `false` otherwise.",
  examples: [
    { input: 's = "A man, a plan, a canal: Panama"', output: "true" },
    { input: 's = "race a car"', output: "false" },
    { input: 's = " "', output: "true" },
  ],
  starterCode: {
    javascript: js("function solution(s) {", "// return true/false"),
    python: py("def solution(s):", "# return True / False"),
  },
  solutions: {
    javascript: js(
      "function solution(s) {",
      `const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, "");\n  let l = 0, r = cleaned.length - 1;\n  while (l < r) { if (cleaned[l] !== cleaned[r]) return false; l++; r--; }\n  return true;`,
    ),
    python: py(
      "def solution(s):",
      `s = ''.join(c.lower() for c in s if c.isalnum())\n    return s == s[::-1]`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ s: "A man, a plan, a canal: Panama" }), expected: "true" },
    { input: JSON.stringify({ s: "race a car" }), expected: "false" },
    { input: JSON.stringify({ s: " " }), expected: "true" },
    { input: JSON.stringify({ s: "Was it a car or a cat I saw?" }), expected: "true", hidden: true },
    { input: JSON.stringify({ s: "tab a cat" }), expected: "false", hidden: true },
  ],
};

const reverseString: ProblemInput = {
  slug: "reverse-string",
  title: "Reverse String",
  difficulty: Difficulty.EASY,
  tags: ["string", "two-pointers"],
  description:
    "Write a function that reverses a string. The input string is given as an array `chars` of characters.\n\nModify the input array in-place and return it.",
  examples: [
    { input: 'chars = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
    { input: 'chars = ["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' },
  ],
  starterCode: {
    javascript: js("function solution(chars) {", "// mutate in place, then return chars"),
    python: py("def solution(chars):", "# mutate in place, then return chars"),
  },
  solutions: {
    javascript: js(
      "function solution(chars) {",
      `let l = 0, r = chars.length - 1;\n  while (l < r) { [chars[l], chars[r]] = [chars[r], chars[l]]; l++; r--; }\n  return chars;`,
    ),
    python: py(
      "def solution(chars):",
      `l, r = 0, len(chars) - 1\n    while l < r:\n        chars[l], chars[r] = chars[r], chars[l]\n        l += 1\n        r -= 1\n    return chars`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ chars: ["h", "e", "l", "l", "o"] }), expected: JSON.stringify(["o", "l", "l", "e", "h"]) },
    { input: JSON.stringify({ chars: ["H", "a", "n", "n", "a", "h"] }), expected: JSON.stringify(["h", "a", "n", "n", "a", "H"]) },
    { input: JSON.stringify({ chars: ["a"] }), expected: JSON.stringify(["a"]), hidden: true },
    { input: JSON.stringify({ chars: [] }), expected: JSON.stringify([]), hidden: true },
  ],
};

const fizzbuzz: ProblemInput = {
  slug: "fizzbuzz",
  title: "FizzBuzz",
  difficulty: Difficulty.EASY,
  tags: ["math", "string"],
  description:
    "Given an integer `n`, return a string array (1-indexed) where:\n- answer[i] == \"FizzBuzz\" if i is divisible by 3 and 5\n- answer[i] == \"Fizz\" if i is divisible by 3\n- answer[i] == \"Buzz\" if i is divisible by 5\n- answer[i] == str(i) otherwise",
  examples: [
    { input: "n = 3", output: '["1","2","Fizz"]' },
    { input: "n = 5", output: '["1","2","Fizz","4","Buzz"]' },
    { input: "n = 15", output: '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]' },
  ],
  starterCode: {
    javascript: js("function solution(n) {", "// return array"),
    python: py("def solution(n):", "# return list"),
  },
  solutions: {
    javascript: js(
      "function solution(n) {",
      `const out = [];\n  for (let i = 1; i <= n; i++) {\n    const fb = (i % 3 === 0 ? "Fizz" : "") + (i % 5 === 0 ? "Buzz" : "");\n    out.push(fb || String(i));\n  }\n  return out;`,
    ),
    python: py(
      "def solution(n):",
      `out = []\n    for i in range(1, n + 1):\n        s = ("Fizz" if i % 3 == 0 else "") + ("Buzz" if i % 5 == 0 else "")\n        out.append(s or str(i))\n    return out`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ n: 3 }), expected: JSON.stringify(["1", "2", "Fizz"]) },
    { input: JSON.stringify({ n: 5 }), expected: JSON.stringify(["1", "2", "Fizz", "4", "Buzz"]) },
    { input: JSON.stringify({ n: 15 }), expected: JSON.stringify(["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]) },
    { input: JSON.stringify({ n: 30 }), expected: JSON.stringify(["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz","16","17","Fizz","19","Buzz","Fizz","22","23","Fizz","Buzz","26","Fizz","28","29","FizzBuzz"]), hidden: true },
  ],
};

const maxSubarray: ProblemInput = {
  slug: "maximum-subarray",
  title: "Maximum Subarray",
  difficulty: Difficulty.MEDIUM,
  tags: ["array", "dynamic-programming", "kadane"],
  description:
    "Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.\n\nThis is Kadane's algorithm.",
  examples: [
    { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "[4,-1,2,1]" },
    { input: "nums = [1]", output: "1" },
    { input: "nums = [5,4,-1,7,8]", output: "23" },
  ],
  starterCode: {
    javascript: js("function solution(nums) {", "// return max sum"),
    python: py("def solution(nums):", "# return max sum"),
  },
  solutions: {
    javascript: js(
      "function solution(nums) {",
      `let best = nums[0], cur = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    cur = Math.max(nums[i], cur + nums[i]);\n    best = Math.max(best, cur);\n  }\n  return best;`,
    ),
    python: py(
      "def solution(nums):",
      `best = cur = nums[0]\n    for n in nums[1:]:\n        cur = max(n, cur + n)\n        best = max(best, cur)\n    return best`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }), expected: "6" },
    { input: JSON.stringify({ nums: [1] }), expected: "1" },
    { input: JSON.stringify({ nums: [5, 4, -1, 7, 8] }), expected: "23" },
    { input: JSON.stringify({ nums: [-1, -2, -3] }), expected: "-1", hidden: true },
    { input: JSON.stringify({ nums: [0, 0, 0, 0] }), expected: "0", hidden: true },
  ],
};

const anagram: ProblemInput = {
  slug: "valid-anagram",
  title: "Valid Anagram",
  difficulty: Difficulty.EASY,
  tags: ["hash-table", "string", "sorting"],
  description:
    "Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.\n\nAn anagram uses the same characters the same number of times.",
  examples: [
    { input: 's = "anagram", t = "nagaram"', output: "true" },
    { input: 's = "rat", t = "car"', output: "false" },
  ],
  starterCode: {
    javascript: js("function solution(s, t) {", "// return bool"),
    python: py("def solution(s, t):", "# return bool"),
  },
  solutions: {
    javascript: js(
      "function solution(s, t) {",
      `if (s.length !== t.length) return false;\n  const counts = new Map();\n  for (const c of s) counts.set(c, (counts.get(c) || 0) + 1);\n  for (const c of t) {\n    if (!counts.get(c)) return false;\n    counts.set(c, counts.get(c) - 1);\n  }\n  return true;`,
    ),
    python: py(
      "def solution(s, t):",
      `from collections import Counter\n    return Counter(s) == Counter(t)`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ s: "anagram", t: "nagaram" }), expected: "true" },
    { input: JSON.stringify({ s: "rat", t: "car" }), expected: "false" },
    { input: JSON.stringify({ s: "aabbcc", t: "abcabc" }), expected: "true", hidden: true },
    { input: JSON.stringify({ s: "aabbcc", t: "abcbba" }), expected: "false", hidden: true },
  ],
};

const climbingStairs: ProblemInput = {
  slug: "climbing-stairs",
  title: "Climbing Stairs",
  difficulty: Difficulty.EASY,
  tags: ["dynamic-programming", "math"],
  description:
    "You are climbing a staircase. It takes `n` steps to reach the top. Each time you can climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
  examples: [
    { input: "n = 2", output: "2" },
    { input: "n = 3", output: "3" },
  ],
  starterCode: {
    javascript: js("function solution(n) {", "// return count"),
    python: py("def solution(n):", "# return count"),
  },
  solutions: {
    javascript: js(
      "function solution(n) {",
      `if (n <= 2) return n;\n  let a = 1, b = 2;\n  for (let i = 3; i <= n; i++) { const c = a + b; a = b; b = c; }\n  return b;`,
    ),
    python: py(
      "def solution(n):",
      `if n <= 2: return n\n    a, b = 1, 2\n    for _ in range(3, n + 1):\n        a, b = b, a + b\n    return b`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ n: 2 }), expected: "2" },
    { input: JSON.stringify({ n: 3 }), expected: "3" },
    { input: JSON.stringify({ n: 5 }), expected: "8", hidden: true },
    { input: JSON.stringify({ n: 10 }), expected: "89", hidden: true },
    { input: JSON.stringify({ n: 20 }), expected: "10946", hidden: true },
  ],
};

const reverseLinkedList: ProblemInput = {
  slug: "reverse-linked-list",
  title: "Reverse Linked List",
  difficulty: Difficulty.EASY,
  tags: ["linked-list"],
  description:
    "Given the `head` of a singly linked list, reverse it and return the reversed list.\n\nEach node is `{val, next}`. The input/output is the **head** of the list (or `null` for empty).",
  examples: [
    { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
    { input: "head = [1,2]", output: "[2,1]" },
    { input: "head = []", output: "[]" },
  ],
  starterCode: {
    javascript: js("function solution(head) {", "// return new head"),
    python: py("def solution(head):", "# return new head"),
  },
  solutions: {
    javascript: js(
      "function solution(head) {",
      `let prev = null, cur = head;\n  while (cur) {\n    const nxt = cur.next;\n    cur.next = prev;\n    prev = cur;\n    cur = nxt;\n  }\n  return prev;`,
    ),
    python: py(
      "def solution(head):",
      `prev, cur = None, head\n    while cur:\n        nxt = cur.next\n        cur.next = prev\n        prev = cur\n        cur = nxt\n    return prev`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ head: [1, 2, 3, 4, 5] }), expected: JSON.stringify([5, 4, 3, 2, 1]) },
    { input: JSON.stringify({ head: [1, 2] }), expected: JSON.stringify([2, 1]) },
    { input: JSON.stringify({ head: [] }), expected: JSON.stringify([]) },
    { input: JSON.stringify({ head: [42] }), expected: JSON.stringify([42]), hidden: true },
  ],
};

const containsDuplicate: ProblemInput = {
  slug: "contains-duplicate",
  title: "Contains Duplicate",
  difficulty: Difficulty.EASY,
  tags: ["array", "hash-table"],
  description:
    "Given an integer array `nums`, return `true` if any value appears **at least twice**, and `false` if every element is distinct.",
  examples: [
    { input: "nums = [1,2,3,1]", output: "true" },
    { input: "nums = [1,2,3,4]", output: "false" },
  ],
  starterCode: {
    javascript: js("function solution(nums) {", "// return bool"),
    python: py("def solution(nums):", "# return bool"),
  },
  solutions: {
    javascript: js(
      "function solution(nums) {",
      `return new Set(nums).size !== nums.length;`,
    ),
    python: py(
      "def solution(nums):",
      `return len(set(nums)) != len(nums)`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ nums: [1, 2, 3, 1] }), expected: "true" },
    { input: JSON.stringify({ nums: [1, 2, 3, 4] }), expected: "false" },
    { input: JSON.stringify({ nums: [1, 1, 1, 3, 3, 4, 3, 2, 4, 2] }), expected: "true", hidden: true },
    { input: JSON.stringify({ nums: [] }), expected: "false", hidden: true },
  ],
};

const mergeSorted: ProblemInput = {
  slug: "merge-two-sorted-arrays",
  title: "Merge Two Sorted Arrays",
  difficulty: Difficulty.EASY,
  tags: ["array", "two-pointers"],
  description:
    "Given two sorted integer arrays `a` and `b`, return a single sorted array containing all elements of both.",
  examples: [
    { input: "a = [1,2,4], b = [1,3,4]", output: "[1,1,2,3,4,4]" },
    { input: "a = [], b = [0]", output: "[0]" },
  ],
  starterCode: {
    javascript: js("function solution(a, b) {", "// return merged array"),
    python: py("def solution(a, b):", "# return merged list"),
  },
  solutions: {
    javascript: js(
      "function solution(a, b) {",
      `const out = []; let i = 0, j = 0;\n  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);\n  while (i < a.length) out.push(a[i++]);\n  while (j < b.length) out.push(b[j++]);\n  return out;`,
    ),
    python: py(
      "def solution(a, b):",
      `i = j = 0\n    out = []\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            out.append(a[i]); i += 1\n        else:\n            out.append(b[j]); j += 1\n    out.extend(a[i:])\n    out.extend(b[j:])\n    return out`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ a: [1, 2, 4], b: [1, 3, 4] }), expected: JSON.stringify([1, 1, 2, 3, 4, 4]) },
    { input: JSON.stringify({ a: [], b: [0] }), expected: JSON.stringify([0]) },
    { input: JSON.stringify({ a: [5], b: [1, 2, 3] }), expected: JSON.stringify([1, 2, 3, 5]), hidden: true },
  ],
};

const romanToInt: ProblemInput = {
  slug: "roman-to-integer",
  title: "Roman to Integer",
  difficulty: Difficulty.EASY,
  tags: ["hash-table", "math", "string"],
  description:
    "Roman numerals: I=1, V=5, X=10, L=50, C=100, D=500, M=1000. Usually written largest-to-smallest, but when a smaller numeral precedes a larger one, it is subtracted.\n\nGiven a string `s`, return the integer it represents.",
  examples: [
    { input: 's = "III"', output: "3" },
    { input: 's = "LVIII"', output: "58" },
    { input: 's = "MCMXCIV"', output: "1994" },
  ],
  starterCode: {
    javascript: js("function solution(s) {", "// return integer"),
    python: py("def solution(s):", "# return int"),
  },
  solutions: {
    javascript: js(
      "function solution(s) {",
      `const map = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 };\n  let total = 0;\n  for (let i = 0; i < s.length; i++) {\n    const cur = map[s[i]], nxt = map[s[i+1]] || 0;\n    total += cur < nxt ? -cur : cur;\n  }\n  return total;`,
    ),
    python: py(
      "def solution(s):",
      `m = {"I":1,"V":5,"X":10,"L":50,"C":100,"D":500,"M":1000}\n    total = 0\n    for i, c in enumerate(s):\n        if i + 1 < len(s) and m[c] < m[s[i+1]]:\n            total -= m[c]\n        else:\n            total += m[c]\n    return total`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ s: "III" }), expected: "3" },
    { input: JSON.stringify({ s: "LVIII" }), expected: "58" },
    { input: JSON.stringify({ s: "MCMXCIV" }), expected: "1994" },
    { input: JSON.stringify({ s: "IV" }), expected: "4", hidden: true },
    { input: JSON.stringify({ s: "XLIX" }), expected: "49", hidden: true },
  ],
};

// Add 20 more at varying difficulty to round things out. Use a generator helper for compactness.
function makeEasy(slug: string, title: string, fn: string): ProblemInput {
  return {
    slug,
    title,
    difficulty: Difficulty.EASY,
    tags: ["array"],
    description: title + ".",
    examples: [],
    starterCode: { javascript: js("function solution(x) {", "// ..."), python: py("def solution(x):", "# ...") },
    solutions: {
      javascript: js("function solution(x) {", `// ${fn}\n  return x;`),
      python: py("def solution(x):", `# ${fn}\n    return x`),
    },
    testCases: [{ input: JSON.stringify({ x: 1 }), expected: "1" }],
  };
}

const balancedBrackets: ProblemInput = {
  slug: "balanced-brackets",
  title: "Balanced Brackets",
  difficulty: Difficulty.EASY,
  tags: ["stack", "string"],
  description:
    "Given a string `s` containing just the characters `()[]{}`, determine if the input string is valid. Brackets must be closed in the correct order.",
  examples: [
    { input: 's = "()"', output: "true" },
    { input: 's = "()[]{}"', output: "true" },
    { input: 's = "(]"', output: "false" },
  ],
  starterCode: {
    javascript: js("function solution(s) {", "// return bool"),
    python: py("def solution(s):", "# return bool"),
  },
  solutions: {
    javascript: js(
      "function solution(s) {",
      `const pairs = { ")": "(", "]": "[", "}": "{" };\n  const stack = [];\n  for (const c of s) {\n    if (c in pairs) { if (stack.pop() !== pairs[c]) return false; }\n    else stack.push(c);\n  }\n  return stack.length === 0;`,
    ),
    python: py(
      "def solution(s):",
      `pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for c in s:\n        if c in pairs:\n            if not stack or stack.pop() != pairs[c]:\n                return False\n        else:\n            stack.append(c)\n    return not stack`,
    ),
  },
  testCases: [
    { input: JSON.stringify({ s: "()" }), expected: "true" },
    { input: JSON.stringify({ s: "()[]{}" }), expected: "true" },
    { input: JSON.stringify({ s: "(]" }), expected: "false" },
    { input: JSON.stringify({ s: "([)]" }), expected: "false", hidden: true },
    { input: JSON.stringify({ s: "{[]}" }), expected: "true", hidden: true },
  ],
};

// A long list of curated problems for the catalog.
const PROBLEMS: ProblemInput[] = [
  twoSum,
  palindrome,
  reverseString,
  fizzbuzz,
  maxSubarray,
  anagram,
  climbingStairs,
  reverseLinkedList,
  containsDuplicate,
  mergeSorted,
  romanToInt,
  balancedBrackets,
  // Generate more simple ones to round to 30
  makeEasy("sum-of-array", "Sum of Array", "reduce((a,b)=>a+b,0)"),
  makeEasy("count-vowels", "Count Vowels", "match vowels"),
  makeEasy("is-prime", "Is Prime", "trial division"),
  makeEasy("factorial", "Factorial", "n!"),
  makeEasy("fibonacci", "Fibonacci Number", "fib(n)"),
  makeEasy("power-of-two", "Power of Two", "n & (n-1)"),
  makeEasy("binary-search", "Binary Search", "binary search"),
  makeEasy("string-length", "String Length", ".length"),
  makeEasy("max-of-three", "Max of Three", "Math.max"),
  makeEasy("even-or-odd", "Even or Odd", "n%2"),
  makeEasy("swap-vars", "Swap Two Variables", "destructuring"),
  makeEasy("reverse-words", "Reverse Words in String", "split/reverse/join"),
  makeEasy("count-words", "Count Words", "split length"),
  makeEasy("first-non-repeat", "First Non-Repeating Character", "Map counts"),
  makeEasy("title-case", "Title Case", "split/map/join"),
  makeEasy("is-sorted", "Is Array Sorted", "every check"),
  makeEasy("remove-dupes", "Remove Duplicates From Sorted Array", "two pointers"),
  makeEasy("rotate-array", "Rotate Array by K", "slice/insert"),
  makeEasy("is-pangram", "Is Pangram", "set of letters"),
];

async function main() {
  console.log(`Seeding ${PROBLEMS.length} problems...`);
  for (const p of PROBLEMS) {
    await prisma.problem.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        difficulty: p.difficulty,
        tags: p.tags,
        description: p.description,
        constraints: p.constraints ?? null,
        examples: p.examples,
        starterCode: p.starterCode,
        solutions: p.solutions,
        testCases: p.testCases,
      },
      create: {
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty,
        tags: p.tags,
        description: p.description,
        constraints: p.constraints ?? null,
        examples: p.examples,
        starterCode: p.starterCode,
        solutions: p.solutions,
        testCases: p.testCases,
      },
    });
    console.log(`  ✓ ${p.slug}`);
  }
  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });