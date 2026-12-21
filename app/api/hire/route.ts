import { NextResponse } from "next/server";
import { SITE_URL } from "@/app/lib/site";
import { triageMessage } from "@/app/lib/ai/triage";
import { getClientIp, rateLimit } from "@/app/lib/ai/ratelimit";
import { checkEmail } from "@/app/lib/email-check";
import { createTransporter, mailConfig, oneLine } from "@/app/lib/mail";
import { createMessage } from "@/app/lib/messages";
import { dbEnabled } from "@/app/lib/db";
import {
  CONTACT_PREFS,
  ENGAGEMENTS,
  START_OPTIONS,
  WORK_MODES,
  interviewSchema,
  labelOf,
} from "@/app/lib/hiring";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Hiring interview (/hire). Saved to the admin inbox like a contact message, with the answers
 * laid out as text, and emailed to the owner when mail is configured.
 */
export async function POST(req: Request) {
  const limited = rateLimit(`hire:${getClientIp(req)}`, 4, 10 * 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = interviewSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? "Please check your answers.", field: issue?.path?.[0] },
      { status: 400 }
    );
  }
  const a = parsed.data;
  // Honeypot: pretend it worked so bots learn nothing.
  if (a.website) return NextResponse.json({ ok: true });

  const one = (v: string) => v.replace(/[\r\n]+/g, " ").trim();
  const name = one(a.name);
  const email = one(a.email);
  const emailCheck = await checkEmail(email);
  if (!emailCheck.ok) {
    return NextResponse.json({ error: emailCheck.message, field: "email" }, { status: 400 });
  }

  const cfg = mailConfig();
  if (!cfg && !dbEnabled) {
    return NextResponse.json({ error: "The hiring form is not configured yet. Please use the contact page." }, { status: 500 });
  }

  const role = one(a.role);
  const company = one(a.company);
  const subject = `Hiring interview: ${role}${company ? ` at ${company}` : ""}`.slice(0, 200);
  const engagement = labelOf(ENGAGEMENTS, a.engagement);
  const answers = [
    `Type of work: ${engagement}`,
    `Role / project: ${role}`,
    company ? `Company: ${company}` : null,
    a.link ? `Link: ${a.link}` : null,
    `Work setup: ${labelOf(WORK_MODES, a.workMode)}${a.location ? ` (${one(a.location)})` : ""}`,
    `Start: ${labelOf(START_OPTIONS, a.start)}`,
    a.budget ? `Budget / salary: ${one(a.budget)}` : null,
    a.skills.length > 0 ? `Skills needed: ${a.skills.map(one).join(", ")}` : null,
    `Preferred contact: ${labelOf(CONTACT_PREFS, a.contactPref)}`,
    `Came from: ${
      { chat: "AI chat", match: "AI job match", interview: "after interviewing my AI", direct: "role details page" }[a.source]
    }`,
  ].filter((l): l is string => l !== null);
  const body = `${answers.join("\n")}\n\nDetails:\n${a.details}`.slice(0, 5000);

  const triage = await triageMessage(name, subject, body);
  const intent = a.engagement === "freelance" || a.engagement === "contract" ? "freelance" : "hiring";
  const urgency = a.start === "asap" ? "high" : a.start === "exploring" ? "low" : "normal";
  const summary =
    triage?.summary ||
    `${engagement} · ${labelOf(WORK_MODES, a.workMode)} · ${labelOf(START_OPTIONS, a.start).toLowerCase()}`;

  let saved = false;
  let id = "";
  if (dbEnabled) {
    try {
      id = await createMessage({ name, email, subject, body, intent, urgency, summary, draft: triage?.draft });
      saved = true;
    } catch (error) {
      console.error("[hire] could not save interview:", error);
    }
  }

  let emailed = false;
  if (cfg) {
    try {
      const { transporter } = createTransporter();
      await transporter.sendMail({
        from: cfg.from,
        replyTo: `${oneLine(name).replace(/["<>]/g, "")} <${email}>`,
        to: cfg.owner,
        subject: `[${intent} | ${urgency}] ${subject}`,
        text:
          `From: ${name} <${email}>\n\n${body}` +
          (id ? `\n\nReply from the admin panel: ${SITE_URL}/admin/messages?id=${id}` : "") +
          (triage?.draft ? `\n\n--- Suggested reply draft ---\n${triage.draft}` : ""),
      });
      emailed = true;
    } catch (error) {
      console.error("[hire] notification email failed:", error);
    }
  }

  if (!saved && !emailed) {
    return NextResponse.json({ error: "Couldn't send that right now. Please try again or use the contact page." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
