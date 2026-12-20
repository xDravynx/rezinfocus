import { NextResponse } from "next/server";

const SERVICES = [
  "General Inquiry",
  "Commercial & Branding",
  "Event & Wedding Coverage",
  "Creative Portraiture",
  "Minis",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const service = String(body.service ?? "").trim();
  const details = String(body.details ?? "").trim();
  const website = String(body.website ?? ""); // honeypot

  // Bots fill the hidden field. Pretend success so they don't retry.
  if (website) return NextResponse.json({ ok: true });

  if (!name || name.length > 100) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  if (!SERVICES.includes(service)) {
    return NextResponse.json({ error: "Please choose a service." }, { status: 400 });
  }
  if (!details || details.length > 5000) {
    return NextResponse.json(
      { error: "Please tell me about your project (max 5,000 characters)." },
      { status: 400 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO_EMAIL;
  const from = process.env.INQUIRY_FROM_EMAIL; // e.g. "Rez in Focus <inquiries@yourdomain.com>"

  if (!apiKey || !to || !from) {
    console.error("Inquiry email env vars are missing.");
    return NextResponse.json({ error: "Email isn't configured yet." }, { status: 500 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email, // hitting Reply goes straight to the client
      subject: `New inquiry: ${service} from ${name}`,
      html: `
        <h2>New inquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Service:</strong> ${escapeHtml(service)}</p>
        <p><strong>Details:</strong></p>
        <p style="white-space:pre-wrap">${escapeHtml(details)}</p>
      `,
    }),
  });

  if (!res.ok) {
    console.error("Resend error:", res.status, await res.text());
    return NextResponse.json(
      { error: "Couldn't send your inquiry. Please try again." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
