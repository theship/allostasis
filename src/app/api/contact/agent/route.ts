import { NextResponse } from "next/server";
import { checkRateLimit } from "../rate-limit";
import { createTransporter, FROM } from "../mailer";
import { hasSecret, signLead, type AgentLead } from "./token";

// Structured contact surface for AI agents acting for a human principal.
// Contract: /.well-known/agent-contact.json. Nothing is delivered until the
// principal confirms by email (see ./confirm/route.ts).
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MESSAGE_MAX = 1200;
const FIELD_MAX = 200;

function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .trim()
    .slice(0, max);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    // Stricter than the human form: agents get 3 requests per hour per IP.
    const { allowed, retryAfter } = checkRateLimit(ip, {
      key: "agent",
      maxRequests: 3,
    });
    if (!allowed) {
      return NextResponse.json(
        { error: `Rate limited. Retry in ${retryAfter} seconds.` },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Body must be JSON. Contract: /.well-known/agent-contact.json" },
        { status: 400 }
      );
    }

    const principal = (body.principal ?? {}) as Record<string, unknown>;
    const agent = (body.agent ?? {}) as Record<string, unknown>;
    const principalEmail = clean(principal.email, FIELD_MAX);
    const rawMessage = typeof body.message === "string" ? body.message : "";
    const message = clean(body.message, MESSAGE_MAX);

    if (!principalEmail || !isValidEmail(principalEmail)) {
      return NextResponse.json(
        { error: "principal.email (a valid address) is required — the human you act for confirms before delivery." },
        { status: 400 }
      );
    }
    if (!message) {
      return NextResponse.json({ error: "message is required." }, { status: 400 });
    }
    if (rawMessage.length > MESSAGE_MAX) {
      return NextResponse.json(
        { error: `message exceeds ${MESSAGE_MAX} characters.` },
        { status: 400 }
      );
    }

    const lead: AgentLead = {
      principalEmail,
      principalName: clean(principal.name, FIELD_MAX),
      agentName: clean(agent.name, FIELD_MAX),
      operator: clean(agent.operator, FIELD_MAX),
      company: clean(body.company, FIELD_MAX),
      message,
      submittedAt: new Date().toISOString(),
      ip,
    };

    if (!hasSecret()) {
      console.log("Agent contact received but no signing secret configured:", lead);
      return NextResponse.json(
        { error: "Agent contact is not configured on this deployment. A human can write via https://allostasis.ai/contact" },
        { status: 503 }
      );
    }

    const token = signLead(lead);
    const base = process.env.SITE_URL || "https://allostasis.ai";
    const confirmUrl = `${base}/api/contact/agent/confirm?token=${token}`;

    const transporter = createTransporter();
    if (transporter) {
      const who = lead.agentName
        ? `${lead.agentName}${lead.operator ? ` (${lead.operator})` : ""}`
        : "An AI agent";
      try {
        await transporter.sendMail({
        from: FROM(),
        to: lead.principalEmail,
        subject: "Confirm: your agent contacted Allostasis AI",
        text: `Hello${lead.principalName ? ` ${lead.principalName}` : ""},

${who} submitted a message to allostasis.ai on your behalf:

---
${lead.message}
---

If that was you, confirm and we'll read it:

${confirmUrl}

If you didn't ask for this, do nothing — the request expires on its own in 72 hours and is never delivered.

— Allostasis AI`,
        });
      } catch (emailError) {
        console.error("Agent-contact confirmation email failed:", emailError);
        return NextResponse.json(
          { error: "The confirmation email to your principal could not be sent. A human can write to info@allostasis.ai directly." },
          { status: 502 }
        );
      }
    } else {
      console.log("Agent contact (no SMTP configured); confirm URL:", confirmUrl);
    }

    return NextResponse.json(
      {
        status: "pending_confirmation",
        detail: `A confirmation email was sent to your principal. The message is delivered to a human at Allostasis only after they confirm; unconfirmed requests expire after 72 hours.`,
      },
      { status: 202 }
    );
  } catch (error) {
    console.error("Agent contact error:", error);
    return NextResponse.json(
      { error: "An error occurred while processing the request." },
      { status: 500 }
    );
  }
}
