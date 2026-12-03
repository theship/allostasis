#!/usr/bin/env node
// CI audit gate (SECOPS): fail on any high/critical npm advisory that is not
// explicitly parked below. Parks are per-advisory, path-scoped, documented,
// and dated: an expired or unmatched park fails the gate loudly. A report we
// cannot positively validate also fails — "could not audit" is never "passed".
// `npm audit fix --force` is never the answer (SECOPS).
import { execSync } from "node:child_process";

// Advisories parked with the owner's knowledge. Each park names the exact
// GHSA id, the only dependency path it may appear at, why, and when it dies.
// Tracked in docs/security-review-2026-11-10.md (items 5 and 13).
const PARKED = [
  // Empty since 2026-12-02. The postcss advisories that were parked here
  // (GHSA-6g55-p6wh-862q, GHSA-r28c-9q8g-f849, at
  // node_modules/next/node_modules/postcss) are cleared by the `overrides`
  // entry in package.json, which makes next@15 use the top-level, patched
  // postcss. Drop that override when Next 16 lands (item 13): Next 16 pins a
  // patched postcss itself.
  // Shape of a park: { ghsa, node, reason, expires: "YYYY-MM-DD" }.
];

const GATED = new Set(["high", "critical"]);
const today = new Date().toISOString().slice(0, 10);

let raw;
try {
  raw = execSync("npm audit --json", { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
} catch (err) {
  // npm audit exits 1 when it finds vulnerabilities; the JSON is still on
  // stdout. Any other shape is a failed audit, not a passed one.
  raw = err.stdout;
  if (!raw) {
    console.error("Audit gate FAILED: npm audit produced no output:", err.message);
    process.exit(2);
  }
}

let report;
try {
  report = JSON.parse(raw);
} catch {
  console.error("Audit gate FAILED: npm audit output is not JSON.");
  process.exit(2);
}

// Positive validation (R1 finding 1): an unreachable registry yields an
// {error} object with no vulnerabilities key — that must fail, not pass.
if (report.error) {
  console.error("Audit gate FAILED: npm audit reported an error:", report.error.summary ?? report.error);
  process.exit(2);
}
if (report.auditReportVersion !== 2 || !report.vulnerabilities || !report.metadata?.vulnerabilities) {
  console.error("Audit gate FAILED: unexpected npm audit report shape (auditReportVersion:", report.auditReportVersion, ").");
  process.exit(2);
}

const failures = [];
const parkedSeen = [];
let gatedPackages = 0;

for (const [name, vuln] of Object.entries(report.vulnerabilities)) {
  if (GATED.has(vuln.severity)) gatedPackages += 1;
  const nodes = vuln.nodes ?? [];
  // Advisory objects live in `via`; strings there are transitive package
  // names whose own entries carry the advisories.
  for (const adv of (vuln.via ?? []).filter((v) => typeof v === "object")) {
    if (!GATED.has(adv.severity)) continue;
    const ghsa = (adv.url ?? "").split("/").pop();
    const park = PARKED.find((p) => p.ghsa === ghsa);
    if (!park) {
      failures.push(`${adv.severity} ${ghsa} in ${name}: ${adv.title} — ${adv.url}`);
      continue;
    }
    if (park.expires <= today) {
      failures.push(`EXPIRED PARK ${ghsa} (expired ${park.expires}): ${park.reason}`);
      continue;
    }
    const strayNodes = nodes.filter((n) => n !== park.node);
    if (strayNodes.length) {
      // The same advisory at an unparked path (e.g. a top-level regression)
      // is not covered by the park.
      failures.push(`${adv.severity} ${ghsa} in ${name} at unparked path(s): ${strayNodes.join(", ")}`);
      continue;
    }
    parkedSeen.push(`${ghsa} (${name} at ${park.node}): ${park.reason}, until ${park.expires}`);
  }
}

// Cross-check against npm's own counts so a format drift cannot silently
// empty the loop above.
const meta = report.metadata.vulnerabilities;
const metaGated = (meta.high ?? 0) + (meta.critical ?? 0);
if (metaGated !== gatedPackages) {
  console.error(`Audit gate FAILED: metadata counts ${metaGated} high/critical package(s) but ${gatedPackages} were inspected — report format drift?`);
  process.exit(2);
}

if (parkedSeen.length) {
  console.log("Parked advisories (documented, path-scoped, dated):");
  for (const line of parkedSeen) console.log("  -", line);
}
if (failures.length) {
  console.error("\nAudit gate FAILED — unparked high/critical advisories:");
  for (const line of failures) console.error("  -", line);
  process.exit(1);
}
console.log(`\nAudit gate passed: ${metaGated} high/critical package(s), all advisories parked and in date.`);
