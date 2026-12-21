import { NextResponse } from "next/server";
import { SITE_URL } from "@/app/lib/site";
import { triageMessage } from "@/app/lib/ai/triage";
import { getClientIp, rateLimit } from "@/app/lib/ai/ratelimit";
import { checkEmail } from "@/app/lib/email-check";
import { createTransporter, mailConfig, oneLine } from "@/app/lib/mail";
import { createMessage } from "@/app/lib/messages";
import { dbEnabled } from "@/app/lib/db";

export async function POST(request: Request) {
  try {
    const limited = rateLimit(`contact:${getClientIp(request)}`, 5, 10 * 60_000);
    if (!limited.ok) {
      return NextResponse.json(
        { message: "Too many messages. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    // Honeypot: real visitors never see or fill this field, bots usually do.
    // Pretend it worked so the bot doesn't learn anything.
    if (body.website) {
      return NextResponse.json({ message: "Email sent successfully", intent: "other" });
    }
    // Strip line breaks from anything that ends up in an email header (header injection).
    const clean = (v: unknown) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();
    const name = clean(body.name);
    const email = clean(body.email);
    const title = clean(body.title);
    const message = String(body.message ?? "").trim();
    if (!name || !title || !message) {
      return NextResponse.json({ message: "Name, subject and message are required" }, { status: 400 });
    }
    // Email is mandatory and must be a real, deliverable address (syntax + the domain accepts mail).
    const emailCheck = await checkEmail(email);
    if (!emailCheck.ok) {
      return NextResponse.json({ message: emailCheck.message, field: "email" }, { status: 400 });
    }
    if (String(message).length > 5000 || String(name).length > 100 || String(title).length > 100) {
      return NextResponse.json({ message: "Message is too long" }, { status: 400 });
    }

    const cfg = mailConfig();
    if (!cfg && !dbEnabled) {
      return NextResponse.json({ message: "The contact service is not configured." }, { status: 500 });
    }

    const triage = await triageMessage(name, title, message);

    // 1) Save to the inbox (the admin panel reads from here).
    let saved = false;
    let id = "";
    if (dbEnabled) {
      try {
        id = await createMessage({
          name,
          email,
          subject: title,
          body: message,
          intent: triage?.intent,
          urgency: triage?.urgency,
          summary: triage?.summary,
          draft: triage?.draft,
        });
        saved = true;
      } catch (error) {
        console.error("[contact] could not save message:", error);
      }
    }

    // 2) Notify the owner by email. Best-effort when the message is already saved.
    let emailed = false;
    if (cfg) {
      try {
        const { transporter } = createTransporter();
        const site = SITE_URL;
        await transporter.sendMail({
          from: cfg.from,
          replyTo: `${oneLine(name).replace(/["<>]/g, "")} <${email}>`,
          to: cfg.owner,
          subject: `${triage ? `[${triage.intent} | ${triage.urgency}] ` : ""}Contact Form: ${name}`,
          text:
            `Name: ${name}
Email: ${email}
Title: ${title}
Message: ${message}` +
            (id && site ? `

Reply from the admin panel: ${site}/admin/messages?id=${id}` : "") +
            (triage
              ? `

--- AI triage ---
Intent: ${triage.intent}
Urgency: ${triage.urgency}
Summary: ${triage.summary}

Suggested reply draft:
${triage.draft}`
              : ""),
        });
        emailed = true;
      } catch (error) {
        console.error("[contact] notification email failed:", error);
      }
    }

    if (!saved && !emailed) {
      return NextResponse.json({ message: "Failed to send message" }, { status: 500 });
    }

    return NextResponse.json({
      message: "Email sent successfully",
      intent: triage?.intent ?? "other",
    });
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { message: "Failed to send email" },
      { status: 500 }
    );
  }
}
