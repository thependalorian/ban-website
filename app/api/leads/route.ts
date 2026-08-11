import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { leads } from "@/db/schema";
import { rateLimited, clientIp } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";

type LeadType = "contact" | "partner" | "incubation" | "scholarship" | "summit" | "newsletter" | "event";

// Map the contact form's "interest" label to a lead type.
function toType(interest: string): LeadType {
  const i = interest.toLowerCase();
  // RSVP first: an event title may itself contain "summit".
  if (i.includes("event rsvp")) return "event";
  if (i.includes("partner")) return "partner";
  if (i.includes("incubation")) return "incubation";
  if (i.includes("scholarship")) return "scholarship";
  if (i.includes("summit")) return "summit";
  if (i.includes("newsletter")) return "newsletter";
  return "contact";
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (rateLimited(`leads:${clientIp(request)}`, 5)) {
    return NextResponse.json({ error: "Too many submissions. Please wait a minute." }, { status: 429 });
  }
  try {
    const { name, email, interest = "General enquiry", message } = await request.json();

    const type = toType(String(interest));
    // Newsletter signups collect email only; every other lead needs a name.
    const leadName =
      type === "newsletter" && !name ? "Newsletter subscriber" : String(name ?? "").trim();
    if (leadName.length < 2 || leadName.length > 120) {
      return NextResponse.json({ error: "A valid name is required." }, { status: 400 });
    }
    if (!emailRe.test(String(email ?? "")) || String(email).length > 254) {
      return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
    }
    if (message != null && String(message).length > 5000) {
      return NextResponse.json({ error: "Message is too long (5000 characters max)." }, { status: 400 });
    }

    await db.insert(leads).values({
      type,
      name: leadName,
      email: String(email).trim(),
      message: message ? `[${interest}] ${message}` : `[${interest}]`,
    });

    logger.info("lead.created", { type });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("lead.create.error", { error: String(error) });
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
