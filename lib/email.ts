import { logger } from "@/lib/logger";

export type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function signupPayUrl(email: string): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ban.org.na").replace(/\/$/, "");
  return `${base}/signup?email=${encodeURIComponent(email.trim().toLowerCase())}`;
}

export function feeDueMailto(input: { to: string; name: string; planLabel: string; amountNad: number }): string {
  const url = signupPayUrl(input.to);
  const subject = encodeURIComponent("BAN membership — complete payment");
  const body = encodeURIComponent(
    `Hello ${input.name},\n\nYour BAN membership offer is ready:\n${input.planLabel} — NAD ${input.amountNad}\n\nComplete signup and payment here:\n${url}\n\nBlockchain Association of Namibia`,
  );
  return `mailto:${encodeURIComponent(input.to)}?subject=${subject}&body=${body}`;
}

/** Send via Resend when configured; otherwise return not_configured (caller uses mailto/copy). */
export async function sendEmail(input: SendEmailInput): Promise<
  { ok: true; id: string } | { ok: false; reason: "not_configured" | "send_failed"; error?: string }
> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    return { ok: false, reason: "not_configured" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
        html: input.html ?? undefined,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      logger.error("email.send_failed", { status: res.status, body: text.slice(0, 500) });
      return { ok: false, reason: "send_failed", error: text.slice(0, 200) };
    }
    const json = (await res.json()) as { id?: string };
    return { ok: true, id: json.id ?? "sent" };
  } catch (error) {
    logger.error("email.send_error", { error: String(error) });
    return { ok: false, reason: "send_failed", error: String(error) };
  }
}

export async function sendFeeDueEmail(input: {
  to: string;
  name: string;
  planLabel: string;
  amountNad: number;
}): Promise<{ ok: true } | { ok: false; reason: string; mailto: string }> {
  const url = signupPayUrl(input.to);
  const mailto = feeDueMailto(input);
  const text = `Hello ${input.name},\n\nYour BAN membership offer is ready:\n${input.planLabel} — NAD ${input.amountNad}\n\nComplete signup and payment here:\n${url}\n\nBlockchain Association of Namibia`;
  const result = await sendEmail({
    to: input.to,
    subject: "BAN membership — complete payment",
    text,
  });
  if (result.ok) return { ok: true };
  return { ok: false, reason: result.reason, mailto };
}
