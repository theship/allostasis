import { NextResponse } from "next/server";
import { checkRateLimit } from "../../rate-limit";
import { createTransporter, FROM, TO } from "../../mailer";
import { verifyLead } from "../token";

// The principal's confirmation click: verifies the signed lead and only then
// delivers it. Stateless, so a re-click within the TTL re-sends — acceptable,
// and rate-limited below.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function page(title: string, body: string, status: number) {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${title} · Allostasis AI</title>
<style>body{font-family:Georgia,'Times New Roman',serif;background:#0d0c0a;color:#ece6da;
display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}
main{max-width:34rem}h1{font-weight:600;letter-spacing:-0.02em}
a{color:#e68a9b}</style></head>
<body><main><h1>${title}</h1><p>${body}</p>
<p><a href="https://allostasis.ai/">allostasis.ai</a></p></main></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

export async function GET(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const { allowed } = checkRateLimit(ip, { key: "agent-confirm", maxRequests: 10 });
  if (!allowed) {
    return page("Slow down", "Too many attempts from this address. Try again later.", 429);
  }

  const token = new URL(request.url).searchParams.get("token") || "";
  const lead = verifyLead(token);
  if (!lead) {
    return page(
      "Link expired or invalid",
      "This confirmation link is no longer valid. Nothing was delivered. If you still want to reach us, the human form is at allostasis.ai/contact.",
      400
    );
  }

  const transporter = createTransporter();
  if (transporter) {
    try {
      await transporter.sendMail({
      from: FROM(),
      to: TO(),
      replyTo: lead.principalEmail,
      subject: `[AGENT] Contact request for ${lead.principalName || lead.principalEmail}`,
      text: `Agent-submitted contact request, confirmed by the principal.

PRINCIPAL
Name: ${lead.principalName || "Not specified"}
Email: ${lead.principalEmail}
Company: ${lead.company || "Not specified"}

AGENT
Name: ${lead.agentName || "Not specified"}
Operator: ${lead.operator || "Not specified"}

MESSAGE
${lead.message}

METADATA
Submitted: ${lead.submittedAt}
Confirmed: ${new Date().toISOString()}
Submitting IP: ${lead.ip}`,
      });
    } catch (emailError) {
      console.error("Agent lead delivery failed:", emailError);
      return page(
        "Something went wrong",
        "Your confirmation worked, but the message could not be delivered. Please email info@allostasis.ai directly.",
        502
      );
    }
  } else {
    console.log("Agent lead confirmed (no SMTP configured):", lead);
  }

  return page(
    "Confirmed — thanks",
    "Your agent's message is on its way to a human at Allostasis. We usually reply within 24–48 hours.",
    200
  );
}
