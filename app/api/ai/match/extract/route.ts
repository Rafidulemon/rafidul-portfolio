import { NextResponse } from "next/server";
import { getClientIp, rateLimit } from "@/app/lib/ai/ratelimit";
import { JobPostError, MAX_UPLOAD_BYTES, textFromFile, textFromUrl } from "@/app/lib/ai/jobpost";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Reads a job post for the AI job match: POST JSON { url } for a link, or multipart
 * form data with a "file" (PDF, DOCX or text). Returns the plain text; nothing is stored.
 */
export async function POST(req: Request) {
  const limited = rateLimit(`match-extract:${getClientIp(req)}`, 12, 10 * 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: `Please wait ${limited.retryAfter}s before trying again.` }, { status: 429 });
  }

  try {
    const type = req.headers.get("content-type") ?? "";
    if (type.includes("multipart/form-data")) {
      const length = Number(req.headers.get("content-length") ?? 0);
      if (length > MAX_UPLOAD_BYTES + 64 * 1024) {
        return NextResponse.json({ error: "That file is over 4 MB." }, { status: 413 });
      }
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
      const out = await textFromFile(file.name, file.type, Buffer.from(await file.arrayBuffer()));
      if (out.text.length < 40) {
        return NextResponse.json(
          { error: "There's almost no text in that file. If it's a scanned image, paste the text instead." },
          { status: 422 }
        );
      }
      return NextResponse.json({ ...out, source: { kind: "file", label: file.name } });
    }

    const body = (await req.json().catch(() => ({}))) as { url?: unknown };
    if (typeof body.url !== "string" || !body.url.trim()) {
      return NextResponse.json({ error: "Paste a link to the job post." }, { status: 400 });
    }
    const out = await textFromUrl(body.url);
    return NextResponse.json({
      text: out.text,
      title: out.title,
      truncated: out.truncated,
      source: { kind: "url", label: out.host },
    });
  } catch (error) {
    if (error instanceof JobPostError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[match] extract failed:", error);
    return NextResponse.json({ error: "Couldn't read that. Paste the job description instead." }, { status: 500 });
  }
}
