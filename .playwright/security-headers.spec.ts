import { test, expect } from "@playwright/test";

// Guards security review item 8: the headers must be present on every
// response class, and the production policy must not carry 'unsafe-eval'
// (CI runs against `next build && next start`, so that is enforced there).
const PATHS = ["/", "/agent-readiness", "/contact", "/llms.txt"];

for (const path of PATHS) {
  test(`security headers on ${path}`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    const csp = res.headers()["content-security-policy"] ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    if (process.env.CI) {
      expect(csp).not.toContain("unsafe-eval");
    }
    expect(res.headers()["x-content-type-options"]).toBe("nosniff");
    expect(res.headers()["x-frame-options"]).toBe("DENY");
    expect(res.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(res.headers()["permissions-policy"]).toContain("camera=()");
  });
}

test("API error pages carry the headers too", async ({ request }) => {
  const res = await request.get("/api/contact/agent/confirm?token=invalid");
  expect(res.status()).toBe(400);
  expect(res.headers()["content-security-policy"] ?? "").toContain("frame-ancestors 'none'");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
});
