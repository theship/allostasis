import { createHmac, timingSafeEqual } from "node:crypto";

// The confirmation link is a stateless signed token: the lead itself rides in
// the URL, so nothing is stored while a request waits on its principal.
// Rotating the secret invalidates pending links, which is acceptable (72h TTL).
const SECRET =
  process.env.CONTACT_SIGNING_SECRET || process.env.SMTP_PASS || "";

export const TOKEN_TTL_MS = 72 * 60 * 60 * 1000;

export type AgentLead = {
  principalEmail: string;
  principalName: string;
  agentName: string;
  operator: string;
  company: string;
  message: string;
  submittedAt: string;
  ip: string;
};

export function hasSecret(): boolean {
  return SECRET.length > 0;
}

export function signLead(lead: AgentLead): string {
  const body = Buffer.from(JSON.stringify(lead)).toString("base64url");
  const sig = createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyLead(token: string): AgentLead | null {
  if (!SECRET) return null;
  const dot = token.lastIndexOf(".");
  if (dot < 1) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", SECRET).update(body).digest();
  let given: Buffer;
  try {
    given = Buffer.from(sig, "base64url");
  } catch {
    return null;
  }
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return null;
  }
  let lead: AgentLead;
  try {
    lead = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (
    typeof lead.principalEmail !== "string" ||
    typeof lead.message !== "string" ||
    typeof lead.submittedAt !== "string"
  ) {
    return null;
  }
  const age = Date.now() - Date.parse(lead.submittedAt);
  if (!Number.isFinite(age) || age < 0 || age > TOKEN_TTL_MS) return null;
  return lead;
}
