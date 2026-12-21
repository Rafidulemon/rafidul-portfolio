import { z } from "zod";

/** Shared by the /hire interview page, its API route and the chat's hiring detection. */

export const ENGAGEMENTS = [
  { value: "full-time", label: "Full-time job" },
  { value: "contract", label: "Contract" },
  { value: "freelance", label: "Freelance project" },
  { value: "part-time", label: "Part-time" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export const WORK_MODES = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "On-site" },
] as const;

export const START_OPTIONS = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-month", label: "Within a month" },
  { value: "1-3-months", label: "In 1–3 months" },
  { value: "exploring", label: "Just exploring" },
] as const;

export const CONTACT_PREFS = [
  { value: "email", label: "Email" },
  { value: "video-call", label: "Video call" },
] as const;

export const SKILL_SUGGESTIONS = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "React Native",
  "AI / LLMs",
  "RAG",
  "Chrome extension",
  "SEO / GEO",
  "PostgreSQL",
  "UI/UX",
];

const values = <T extends readonly { value: string }[]>(list: T) =>
  list.map((o) => o.value) as [T[number]["value"], ...T[number]["value"][]];

export const labelOf = (list: readonly { value: string; label: string }[], v: string) =>
  list.find((o) => o.value === v)?.label ?? v;

const text = (max: number) => z.string().trim().max(max);
/** A required answer, with the same message whether it is missing or too short. */
const answer = (max: number, min: number, message: string) =>
  z.string({ required_error: message, invalid_type_error: message }).trim().min(min, message).max(max);

export const interviewSchema = z.object({
  engagement: z.enum(values(ENGAGEMENTS), { errorMap: () => ({ message: "Pick the type of work" }) }),
  role: answer(120, 2, "Add the role or project name"),
  company: text(120).optional().default(""),
  link: text(300)
    .optional()
    .default("")
    .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Links must start with https://"),
  workMode: z.enum(values(WORK_MODES), { errorMap: () => ({ message: "Pick a work setup" }) }),
  location: text(120).optional().default(""),
  start: z.enum(values(START_OPTIONS), { errorMap: () => ({ message: "Pick a start time" }) }),
  budget: text(120).optional().default(""),
  skills: z.array(text(40).min(1)).max(12).optional().default([]),
  details: answer(3000, 20, "Tell me a little more (20+ characters)"),
  name: answer(100, 1, "Your name is required"),
  email: answer(200, 3, "Your email is required"),
  contactPref: z.enum(values(CONTACT_PREFS)).optional().default("email"),
  source: z.enum(["chat", "match", "interview", "direct"]).optional().default("direct"),
  website: z.string().optional(), // honeypot
});

export type Interview = z.infer<typeof interviewSchema>;

/**
 * Cheap, deterministic check for "this person wants to hire me". The chat model is asked to
 * spot hiring intent itself; this is the safety net so the interview link still appears when
 * it doesn't (or when the AI is offline).
 */
const HIRING_PATTERNS = [
  /\b(hire|hiring|recruit\w*|headhunt\w*)\b/i,
  /\b(job|role|position)\s+(offer|opening|opportunit\w*)\b/i,
  /\b(open|vacant)\s+(role|position)s?\b|\bvacanc(y|ies)\b/i,
  /\b(we|i)(['’]re|['’]m| are| am)?\s+(looking|searching)\s+for\s+(a|an)?\s*[\w\s-]{0,30}(developer|engineer|freelancer|contractor|programmer)\b/i,
  /\b(interview\s+(you|with you)|schedule\s+(an|a)\s+(interview|call)|book\s+(a|an)\s+(call|meeting|interview))\b/i,
  /\b(join\s+(our|my)\s+team|work\s+(with|for)\s+(us|our\s+(company|team|startup)))\b/i,
  /\b(freelance|contract|part[- ]time|full[- ]time)\s+(work|project|role|job|gig|basis|position|engineer|developer)\b/i,
  /\b(your\s+(hourly\s+)?rates?|salary\s+expectations?|expected\s+salary|what\s+do\s+you\s+charge|how\s+much\s+do\s+you\s+charge)\b/i,
  /\b(can|could|would)\s+you\s+(build|develop|make|create|design)\s+(a|an|my|our|me)\b/i,
  /\bare\s+you\s+(available|open)\s+(for|to)\s+(work|hire|new|freelance|contract|a\s+new|projects?|roles?|opportunit\w*)/i,
  /\b(i|we)\s+(have|need)\s+(a|an)\s+(project|app|website|job|role)\b/i,
];

export function detectHiringIntent(message: string): boolean {
  const m = message.slice(0, 1000);
  return HIRING_PATTERNS.some((re) => re.test(m));
}

export const HIRE_MARKER = "[[hire]]";

// ---------- "Interview me" (/hire) ----------

/**
 * No limit on questions during the interview. This only caps how many Q&As one transcript
 * submission may carry (an abuse guard, far beyond a real interview).
 */
export const MAX_TRANSCRIPT_TURNS = 100;

export const INTERVIEW_QUESTIONS: { group: string; items: string[] }[] = [
  {
    group: "Warm-up",
    items: ["Tell me about yourself.", "What kind of role are you looking for next?"],
  },
  {
    group: "Experience",
    items: [
      "Walk me through a project you're most proud of.",
      "What was your role at Brand Cloud, and what did you build?",
      "Have you shipped AI or LLM features in production?",
    ],
  },
  {
    group: "Technical",
    items: [
      "How would you structure a large Next.js app?",
      "How do you build a RAG system that gives reliable answers?",
      "How do you keep a web app fast as it grows?",
    ],
  },
  {
    group: "Working style",
    items: [
      "Tell me about a time you had a tight deadline.",
      "How do you work with remote teams in other time zones?",
      "Why should we hire you?",
    ],
  },
];

export const interviewSubmissionSchema = z.object({
  name: answer(100, 1, "Your name is required"),
  email: answer(200, 3, "Your email is required"),
  company: text(120).optional().default(""),
  role: text(120).optional().default(""),
  note: text(1000).optional().default(""),
  transcript: z
    .array(z.object({ q: text(500).min(1), a: text(3000) }))
    .min(1, "Ask at least one question first")
    .max(MAX_TRANSCRIPT_TURNS),
  website: z.string().optional(), // honeypot
});
