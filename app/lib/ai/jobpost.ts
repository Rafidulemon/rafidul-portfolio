import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";
import zlib from "node:zlib";

/**
 * Turns a job post into plain text for the AI job match: from a public URL, or from an
 * uploaded PDF, DOCX or text file.
 */

export const MAX_JOB_TEXT = 8000;
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel functions accept bodies up to 4.5 MB
const MAX_PAGE_BYTES = 3 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 4;

export class JobPostError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export type JobPostText = { text: string; title?: string; truncated: boolean };

// ---------- text helpers ----------

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—",
  hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", bull: "•", middot: "·",
};

export function decodeEntities(s: string) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

function tidy(text: string): JobPostText {
  const clean = text
    .replace(/\r/g, "")
    .replace(/[ \t\f\v ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { text: clean.slice(0, MAX_JOB_TEXT), truncated: clean.length > MAX_JOB_TEXT };
}

/** Readable text from an HTML fragment, keeping paragraph and list breaks. */
function htmlToText(html: string) {
  return decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(script|style|noscript|svg|template|iframe|head)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<li\b[^>]*>/gi, "\n• ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/?(p|div|section|article|h[1-6]|ul|ol|li|tr|table|header|footer|main|aside|blockquote|dd|dt)\b[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  );
}

/** Job boards usually embed a schema.org JobPosting; it is the cleanest source when present. */
function jobPostingFromJsonLd(html: string): { title?: string; text: string } | null {
  const blocks = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) ?? [];
  for (const block of blocks) {
    const json = block.replace(/^<script[^>]*>/i, "").replace(/<\/script>$/i, "");
    let data: unknown;
    try {
      data = JSON.parse(json);
    } catch {
      continue;
    }
    const stack: unknown[] = [data];
    while (stack.length) {
      const node = stack.pop();
      if (Array.isArray(node)) {
        stack.push(...node);
        continue;
      }
      if (!node || typeof node !== "object") continue;
      const obj = node as Record<string, unknown>;
      const type = obj["@type"];
      const isJob = type === "JobPosting" || (Array.isArray(type) && type.includes("JobPosting"));
      if (isJob && typeof obj.description === "string") {
        const org = obj.hiringOrganization as Record<string, unknown> | undefined;
        const parts = [
          typeof obj.title === "string" ? `Job title: ${obj.title}` : "",
          typeof org?.name === "string" ? `Company: ${org.name}` : "",
          typeof obj.employmentType === "string" ? `Employment type: ${obj.employmentType}` : "",
          htmlToText(decodeEntities(obj.description)),
          typeof obj.qualifications === "string" ? htmlToText(obj.qualifications) : "",
          typeof obj.skills === "string" ? `Skills: ${obj.skills}` : "",
        ];
        return { title: typeof obj.title === "string" ? obj.title : undefined, text: parts.filter(Boolean).join("\n\n") };
      }
      if (obj["@graph"]) stack.push(obj["@graph"]);
    }
  }
  return null;
}

export function textFromHtml(html: string): JobPostText {
  const job = jobPostingFromJsonLd(html);
  if (job && job.text.length > 200) return { ...tidy(job.text), title: job.title };

  const title = decodeEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim() || undefined;
  // Prefer the main content area when the page marks one.
  const main =
    html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ??
    html.match(/<article\b[\s\S]*?<\/article>/i)?.[0] ??
    html.match(/<body\b[\s\S]*?<\/body>/i)?.[0] ??
    html;
  const withoutChrome = main.replace(/<(nav|header|footer|form|button|select)\b[\s\S]*?<\/\1>/gi, " ");
  return { ...tidy(htmlToText(withoutChrome)), title };
}

// ---------- files ----------

/** Reads one entry from a zip archive (enough to get word/document.xml out of a .docx). */
function readZipEntry(buf: Buffer, name: string): Buffer | null {
  // End of central directory record: last 22+ bytes, signature 0x06054b50.
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return null;
  const entries = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < entries && p + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) return null;
    const method = buf.readUInt16LE(p + 10);
    const compressed = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const entryName = buf.toString("utf8", p + 46, p + 46 + nameLen);
    if (entryName === name) {
      if (buf.readUInt32LE(local) !== 0x04034b50) return null;
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const data = buf.subarray(start, start + compressed);
      if (method === 0) return Buffer.from(data);
      if (method === 8) return zlib.inflateRawSync(data, { maxOutputLength: 20 * 1024 * 1024 });
      return null;
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

function docxToText(buf: Buffer) {
  const xml = readZipEntry(buf, "word/document.xml");
  if (!xml) throw new JobPostError("That Word file couldn't be read. Try saving it as PDF, or paste the text.");
  return decodeEntities(
    xml
      .toString("utf8")
      .replace(/<w:tab\/>/g, "\t")
      .replace(/<w:(br|cr)\b[^>]*\/>/g, "\n")
      .replace(/<\/w:p>/g, "\n")
      .replace(/<[^>]+>/g, "")
  );
}

async function pdfToText(buf: Buffer) {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}

const kindOf = (name: string, type: string) => {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (ext === "pdf" || type === "application/pdf") return "pdf";
  if (ext === "docx" || type.includes("wordprocessingml")) return "docx";
  if (["txt", "md", "markdown", "text"].includes(ext) || type.startsWith("text/plain") || type === "text/markdown") return "text";
  if (ext === "html" || ext === "htm" || type === "text/html") return "html";
  return null;
};

export async function textFromFile(name: string, type: string, buf: Buffer): Promise<JobPostText> {
  if (buf.length === 0) throw new JobPostError("That file is empty.");
  if (buf.length > MAX_UPLOAD_BYTES) throw new JobPostError("That file is over 4 MB. Try a smaller file or paste the text.", 413);
  const kind = kindOf(name, type);
  try {
    if (kind === "pdf") return tidy(await pdfToText(buf));
    if (kind === "docx") return tidy(docxToText(buf));
    if (kind === "html") return textFromHtml(buf.toString("utf8"));
    if (kind === "text") return tidy(buf.toString("utf8"));
  } catch (error) {
    if (error instanceof JobPostError) throw error;
    console.error("[match] file extraction failed:", error);
    throw new JobPostError("That file couldn't be read. If it's a scanned PDF, paste the text instead.", 422);
  }
  throw new JobPostError("Upload a PDF, Word (.docx) or text file.", 415);
}

// ---------- links ----------

/** Loopback, private, link-local, CGNAT, multicast and other non-public ranges. */
export function isPrivateAddress(address: string): boolean {
  const v = isIP(address);
  if (v === 4) {
    const [a, b] = address.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19))
    );
  }
  if (v === 6) {
    const s = address.toLowerCase();
    const mapped = s.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateAddress(mapped[1]);
    return (
      s === "::" || s === "::1" ||
      s.startsWith("fc") || s.startsWith("fd") || // unique local
      /^fe[89ab]/.test(s) || // link-local
      s.startsWith("ff") || // multicast
      s.startsWith("64:ff9b:") || s.startsWith("2001:db8")
    );
  }
  return true;
}

/** DNS lookup that refuses private addresses, used for every connection (so redirects and DNS rebinding can't reach internal hosts). */
const safeLookup: typeof dnsLookup = ((hostname: string, options: unknown, callback: unknown) => {
  const cb = (typeof options === "function" ? options : callback) as (
    err: NodeJS.ErrnoException | null,
    address: string | LookupAddress[],
    family?: number
  ) => void;
  const opts = (typeof options === "object" && options ? options : {}) as { all?: boolean };
  dnsLookup(hostname, { all: true }, (err, addresses) => {
    if (err) return cb(err, "", 0);
    const list = addresses as LookupAddress[];
    if (list.length === 0 || list.some((a) => isPrivateAddress(a.address))) {
      const blocked = Object.assign(new Error("Blocked address"), { code: "EBLOCKED" });
      return cb(blocked, "", 0);
    }
    if (opts.all) return cb(null, list);
    cb(null, list[0].address, list[0].family);
  });
}) as typeof dnsLookup;

function checkUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new JobPostError("That doesn't look like a link. It should start with https://");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new JobPostError("Only http(s) links can be read.");
  if (url.username || url.password) throw new JobPostError("Links with a username or password can't be read.");
  if (url.port && url.port !== "80" && url.port !== "443") throw new JobPostError("That link uses an unusual port and can't be read.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new JobPostError("That link points to a private address.");
  }
  if (isIP(host) && isPrivateAddress(host)) throw new JobPostError("That link points to a private address.");
  return url;
}

type Fetched = { status: number; headers: http.IncomingHttpHeaders; body: Buffer };

function getOnce(url: URL): Promise<Fetched> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const req = client.request(
      url,
      {
        method: "GET",
        lookup: safeLookup,
        timeout: FETCH_TIMEOUT_MS,
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; PortfolioJobMatch/1.0; reads one job post on request)",
          accept: "text/html,application/xhtml+xml,application/pdf,text/plain;q=0.9,*/*;q=0.5",
          "accept-encoding": "gzip, deflate, br",
          "accept-language": "en,*;q=0.5",
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400) {
          res.resume();
          return resolve({ status, headers: res.headers, body: Buffer.alloc(0) });
        }
        const enc = String(res.headers["content-encoding"] ?? "").toLowerCase();
        const stream =
          enc === "gzip" ? res.pipe(zlib.createGunzip()) :
          enc === "deflate" ? res.pipe(zlib.createInflate()) :
          enc === "br" ? res.pipe(zlib.createBrotliDecompress()) :
          res;
        const chunks: Uint8Array[] = [];
        let size = 0;
        stream.on("data", (c: Uint8Array) => {
          size += c.length;
          if (size > MAX_PAGE_BYTES) {
            req.destroy();
            reject(new JobPostError("That page is too large to read. Paste the job description instead.", 413));
            return;
          }
          chunks.push(c);
        });
        stream.on("end", () => resolve({ status, headers: res.headers, body: Buffer.concat(chunks) }));
        stream.on("error", reject);
      }
    );
    req.on("timeout", () => req.destroy(new JobPostError("That page took too long to respond.", 504)));
    req.on("error", (err: NodeJS.ErrnoException) => {
      if (err instanceof JobPostError) return reject(err);
      if (err.code === "EBLOCKED") return reject(new JobPostError("That link points to a private address."));
      if (err.code === "ENOTFOUND") return reject(new JobPostError("That website couldn't be found. Check the link."));
      reject(new JobPostError("That page couldn't be reached. Paste the job description instead.", 502));
    });
    req.end();
  });
}

export async function textFromUrl(raw: string): Promise<JobPostText & { host: string }> {
  let url = checkUrl(raw);
  let res: Fetched | null = null;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    res = await getOnce(url);
    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      url = checkUrl(new URL(res.headers.location, url).toString());
      continue;
    }
    break;
  }
  if (!res || (res.status >= 300 && res.status < 400)) throw new JobPostError("That link redirects too many times.");
  if (res.status === 401 || res.status === 403 || res.status === 999) {
    throw new JobPostError("That site doesn't let tools read its pages (it may need a login). Paste the job description instead.", 422);
  }
  if (res.status === 404) throw new JobPostError("That page wasn't found (404). Check the link.", 422);
  if (res.status >= 400) throw new JobPostError(`That site returned an error (${res.status}). Paste the job description instead.`, 422);

  const type = String(res.headers["content-type"] ?? "").toLowerCase();
  const name = url.pathname.split("/").pop() ?? "";
  let out: JobPostText;
  if (type.includes("application/pdf") || name.toLowerCase().endsWith(".pdf")) {
    out = tidy(await pdfToText(res.body));
  } else if (type.includes("html") || type === "" || type.includes("xml")) {
    out = textFromHtml(res.body.toString("utf8"));
  } else if (type.startsWith("text/")) {
    out = tidy(res.body.toString("utf8"));
  } else {
    throw new JobPostError("That link isn't a web page or PDF. Paste the job description instead.", 415);
  }
  if (out.text.length < 200) {
    throw new JobPostError(
      "Couldn't find a job description on that page (it may load with JavaScript or need a login). Paste the text instead.",
      422
    );
  }
  return { ...out, host: url.hostname.replace(/^www\./, "") };
}
