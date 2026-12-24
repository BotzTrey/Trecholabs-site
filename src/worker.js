// Trecho Labs: serves the site and emails website requests from /start to our inbox.
// Emails go out through Cloudflare (free when sending to a verified address), so the
// page only says "sent" once Cloudflare has accepted the email.
import { EmailMessage } from "cloudflare:email";

const FROM = "requests@trecholabs.com"; // must be on the domain set up for email in Cloudflare
const TO = "trecholabs@gmail.com";      // must be a verified destination address in Cloudflare
const SITE = "trecholabs.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/start") {
      if (request.method !== "POST") return json({ ok: false, error: "Use POST" }, 405);
      return handleStart(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleStart(request, env) {
  const origin = request.headers.get("Origin") || "";
  if (origin && !/^https:\/\/(www\.)?trecholabs\.com$|^https:\/\/([\w-]+-)?trecholabs-site\.[\w-]+\.workers\.dev$/.test(origin)) {
    return json({ ok: false, error: "Not allowed" }, 403);
  }
  const raw = await request.text();
  if (raw.length > 60000) return json({ ok: false, error: "Too long" }, 413);
  let data;
  try { data = JSON.parse(raw); } catch { return json({ ok: false, error: "Bad request" }, 400); }
  if (!data || typeof data !== "object" || Array.isArray(data)) return json({ ok: false, error: "Bad request" }, 400);

  const fields = Object.entries(data)
    .filter(([, v]) => typeof v === "string" && v.trim())
    .slice(0, 60)
    .map(([k, v]) => [clean(k, 80).replace(/\n/g, " "), clean(v, 8000)]);
  const get = (name) => (fields.find(([k]) => k === name) || [])[1] || "";
  const business = get("Business"), email = get("Email");
  if (!get("Name") || !business || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) {
    return json({ ok: false, error: "Name, business and email are required" }, 400);
  }

  const subject = "New website request: " + business.replace(/\s+/g, " ").slice(0, 120);
  const text = fields.map(([k, v]) => `${k}:\n${v}`).join("\n\n") + `\n\nSent from the start form on ${SITE}`;
  const rows = fields.map(([k, v]) =>
    `<tr><th align="left" valign="top" style="padding:8px 12px;background:#f8f9fb;border:1px solid #dfe3e8;font:600 14px Arial">${esc(k)}</th>` +
    `<td style="padding:8px 12px;border:1px solid #dfe3e8;font:14px Arial;white-space:pre-wrap">${esc(v)}</td></tr>`).join("");
  const html = `<div style="font:15px Arial;color:#1d2b3a"><h2 style="margin:0 0 12px">${esc(subject)}</h2>` +
    `<table cellspacing="0" style="border-collapse:collapse;max-width:640px">${rows}</table>` +
    `<p style="color:#5b6673;font-size:13px">Hit reply to answer the customer. Sent from the start form on ${SITE}</p></div>`;

  const boundary = "b" + crypto.randomUUID().replace(/-/g, "");
  const mime = [
    `From: "Trecho Labs Website" <${FROM}>`,
    `To: <${TO}>`,
    `Reply-To: <${email}>`,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${SITE}>`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ].join("\r\n") + "\r\n\r\n" +
    `--${boundary}\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(text)}\r\n` +
    `--${boundary}\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(html)}\r\n` +
    `--${boundary}--\r\n`;

  try {
    await env.REQUESTS.send(new EmailMessage(FROM, TO, mime));
    return json({ ok: true });
  } catch (err) {
    console.error("Website request email failed:", err && err.message);
    return json({ ok: false, error: "Email failed" }, 502);
  }
}

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const clean = (s, max) => String(s).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const b64 = (s) => { const bytes = new TextEncoder().encode(s); let bin = ""; for (const b of bytes) bin += String.fromCharCode(b); return btoa(bin).replace(/.{76}/g, "$&\r\n"); };
const encodeHeader = (s) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s).replace(/\r\n/g, "")}?=`);
