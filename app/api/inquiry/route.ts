import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

const SERVICES = [
  "General Inquiry",
  "Commercial & Branding",
  "Event & Wedding Coverage",
  "Creative Portraiture",
  "Minis",
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const sanitizeHeaderValue = (s: string) =>
  s.replace(/[\r\n\u0000-\u001F\u007F]/g, " ").trim();

const readString = (value: unknown) =>
  typeof value === "string" ? value : null;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const rawName = readString(body.name);
  const rawEmail = readString(body.email);
  const rawService =
    body.service === undefined ? "General Inquiry" : readString(body.service);
  const rawDetails = readString(body.details);
  const website = readString(body.website) ?? "";

  if (
    rawName === null ||
    rawEmail === null ||
    rawService === null ||
    rawDetails === null
  ) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Bots fill the hidden field. Pretend success so they don't retry.
  if (website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = rawName.trim();
  const email = rawEmail.trim();
  const service = rawService.trim() || "General Inquiry";
  const details = rawDetails.trim();

  if (!name || name.length > 100) {
    return NextResponse.json(
      { error: "Please enter your name." },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json(
      { error: "Please enter a valid email." },
      { status: 400 }
    );
  }
  if (!SERVICES.includes(service as (typeof SERVICES)[number])) {
    return NextResponse.json(
      { error: "Please choose a service." },
      { status: 400 }
    );
  }
  if (!details || details.length > 5000) {
    return NextResponse.json(
      { error: "Please tell me about your project (max 5,000 characters)." },
      { status: 400 }
    );
  }

  const host = process.env.MAILTRAP_HOST;
  const port = Number(process.env.MAILTRAP_PORT || 587);
  const user = process.env.MAILTRAP_USER;
  const pass = process.env.MAILTRAP_PASS;
  const to = process.env.INQUIRY_TO_EMAIL;
  const from = process.env.INQUIRY_FROM_EMAIL;

  if (!host || !user || !pass || !to || !from) {
    console.error("Inquiry email env vars are missing.");
    return NextResponse.json(
      { error: "Email isn't configured yet." },
      { status: 500 }
    );
  }

  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  const safeSubject = sanitizeHeaderValue(
    `New inquiry: ${service} from ${name}`
  ).slice(0, 200);

  const message = {
    from,
    to,
    replyTo: email,
    subject: safeSubject,
    text: [
      "New inquiry",
      `Name: ${name}`,
      `Email: ${email}`,
      `Service: ${service}`,
      "",
      "Details:",
      details,
    ].join("\n"),
    html: `
      <h2>New inquiry</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Service:</strong> ${escapeHtml(service)}</p>
      <p><strong>Details:</strong></p>
      <p style="white-space:pre-wrap">${escapeHtml(details)}</p>
    `,
  };

  try {
    await transport.sendMail(message);
  } catch (error) {
    console.error("Mailtrap SMTP error:", error);
    return NextResponse.json(
      { error: "Couldn't send your inquiry. Please try again." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}