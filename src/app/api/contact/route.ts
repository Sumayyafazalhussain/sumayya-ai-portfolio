import { Resend } from "resend";
import { z } from "zod";
import { contactSchema } from "@/lib/contact-schema";
import { contact } from "@/data/site";

/**
 * POST /api/contact
 * - 200 { ok: true }                    sent (or silently dropped spam)
 * - 400 { ok: false, fieldErrors }      validation failed
 * - 503 { ok: false, fallback: "mailto" } no RESEND_API_KEY configured → the client opens a mailto link
 * - 502 { ok: false, fallback: "mailto" } Resend rejected the request
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill every field. Pretend success, send nothing.
  if (body && typeof body === "object" && "company" in body && (body as { company?: unknown }).company) {
    return Response.json({ ok: true });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return Response.json({ ok: false, fallback: "mailto" }, { status: 503 });
  }

  const { name, email, projectType, message } = parsed.data;
  const safeName = name.replace(/[\r\n]+/g, " ");
  const to = process.env.CONTACT_TO_EMAIL || contact.email;
  // Resend's shared sender only delivers to your own Resend account email.
  // After verifying a domain in Resend, set CONTACT_FROM_EMAIL, e.g. "Portfolio <hello@yourdomain.com>".
  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: [to],
      replyTo: email,
      subject: `New inquiry: ${projectType} from ${safeName}`,
      text: [
        `Name: ${safeName}`,
        `Email: ${email}`,
        `Project type: ${projectType}`,
        "",
        message,
        "",
        "— Sent from the portfolio contact form (consent given).",
      ].join("\n"),
    });
    if (error) {
      console.error("Resend error:", error);
      return Response.json({ ok: false, fallback: "mailto" }, { status: 502 });
    }
  } catch (err) {
    console.error("Contact form failed:", err);
    return Response.json({ ok: false, fallback: "mailto" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
