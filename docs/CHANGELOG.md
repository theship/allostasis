# Changelog

All notable structural, positioning, and architectural changes to the Allostasis AI site.

## 2026-12-03 — Security: first Dependabot round; majors parked until Next 16

### Changed
- Dependabot's first weekly round, merged by the owner after CI: actions/checkout
  5.1.0 → 7.0.1 (PR 5) and the grouped minor+patch npm bump, 10 packages (PR 6).
- The two major bumps parked with `@dependabot ignore this major version`:
  `@next/mdx` 16 (PR 7 — CI green, but a plugin one major ahead of the framework is
  skew with no upside) and `eslint-config-next` 16 (PR 9 — its flat config crashes
  Next 15's deprecated `next lint`). Both return with the Next 16 upgrade (item 13).
- Branch ruleset on `main` re-verified through the API during the round: pull request
  required, `ci` check required on an up-to-date branch, force pushes and deletion
  blocked, bypass list empty.

## 2026-12-02 — Security: postcss advisories cleared with a package.json override

### Changed
- next@15 pins postcss 8.4.31, which carried four advisories. An `overrides` entry
  now points next at the top-level postcss 8.5.33, removing the pinned copy from the
  lockfile; `npm audit` reports no findings and the audit gate's two dated parks are
  deleted (PR 14). The override goes away with Next 16 (item 13).

## 2026-12-01 — Security: CI, Dependabot, audit gate, security headers (review items 7 and 8)

Two pull requests, both reviewed by independent adversarial reviewers before push.

### Added
- **CI on every PR and push to `main`** (PR 3): lint, typecheck, `scripts/audit-gate.mjs`
  (fails on any unparked high/critical advisory; parks are per-GHSA, path-scoped and dated),
  and the full Playwright suite against a production build. Actions SHA-pinned, read-only
  token, no credential persistence.
- **Dependabot**: npm and github-actions, weekly, grouped minor+patch, majors separate,
  7-day cooldown.
- **Security headers on every response** (PR 4): Content-Security-Policy with
  dev/preview/production variants (production: no `unsafe-eval`, no third-party script hosts,
  `frame-src 'none'`), `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`,
  `Permissions-Policy`. JSON-LD `<` escaping; contact form `method="post"` against
  pre-hydration GET leaks. Asserted by `.playwright/security-headers.spec.ts`, verified live.

### Changed
- The first full CI run exposed stale Playwright specs (pre-rewrite copy) and four em dashes
  on /agent-readiness that violated the guide's own style test; specs updated, copy reworded.
- cross-spawn bumped to 7.1.2 after the audit gate caught GHSA-ghv9-86vm-4v8m (critical,
  dev-only via eslint) the day it was published.

- Review closeout the same day: `/methods` now redirects on-domain to `/agent-readiness`;
  retired deploy scripts deleted; mail DNS tightened (SPF `-all`, DMARC `p=quarantine`);
  branch ruleset on `main` requires a pull request and the `ci` check; agent allowlist trimmed.
- Print stylesheet: printing a page to PDF now renders black on white with the header once.

### Open
- Permission-mode decision (review item 9), Next.js 16 (item 13), DMARC `p=reject` follow-up.

## 2026-11-10 — Security: credential purge, review, and SecOps process

Active secfix day. Full detail in [security-review-2026-11-10.md](security-review-2026-11-10.md).

### Changed
- **History rewritten to replace two committed credentials with placeholders on every branch.**
  28 of 30 commits were rewritten with `git filter-repo` and all branches force-pushed. **Every
  commit SHA from November 2025 onward changed: existing clones must be re-cloned.** GitHub's
  signatures on the two merge commits were dropped by the rewrite. Follow-ups are tracked in the
  review.

### Added
- [SECOPS.md](SECOPS.md): the dependency-watch, notification and prioritization process for this
  repo, with rules for agents (duty to disclose security issues, correcting wrong statements with
  a follow-up action, credential handling, authorisation) and an agent permissions review.
- Root `CLAUDE.md`: the standing agent rules, loaded by every session.
- `.gitignore`: agent worktrees are now ignored.

### Open (prioritised in the review)
- P0: close out the credential exposure (see the review).
- P1: Next.js 15.5.29; `npm audit fix`; contact route and form hardening; confirm the live form delivers.
- P2: Dependabot alerts, CI and branch protection; security headers; trim agent permissions.
- P3: Next.js 16 before 2027-01-31; nodemailer major.

## 2026-11-10 — Field Guide restructured to three layers, seven experiments

Content-model change in `copy.ts`, in preparation for a manual copy pass. Structure only: every
existing failure pattern, procedure, and "Passing the bar" carries over verbatim.

### Structure
- **Six layers in three groups → three layers.** The retired group headings become the layers
  themselves: **Content** (the objects you expose to an agent), **Domain of interest** (a dynamic
  knowledge graph that bounds what agents may investigate), and **Operations** (an instrumented,
  auditable process). Rendered in process order.
- **Seven tests → seven experiments, numbered 1-7 flat.** The 01a/01b split is gone; each former
  layer (and each half of old Layer 01) is now one experiment. Distributed 2 / 1 / 4 across the
  three layers.
- `LayerPart` and `LayerGroupId` retired; new `Experiment` and `LayerId` types. A layer now carries
  `experiments[]`; the old `test` sub-block is now `procedure`, labelled with the probe name
  ("The tradeoff probe", "The ten-term diff", and so on).

### Copy
- Title, metadata, OG, subtitle, `layersIntro`, mid-CTA, honest problem, offers, and the homepage
  thesis all move from "six layers / seven tests" to "three layers / seven experiments".
- Cross-references inside the prose renumbered (e.g. "points at 01a" → "points at experiment 1").
- Three layer intros seeded from the retired group headings and layer copy, each flagged with a
  `// TODO(operator)` comment for rewriting.

### Components / tests
- `LayerCard.tsx` renders a layer and nests its experiments; `page.tsx` drops the group-heading
  machinery. Heading levels: h3 layers, h4 experiments.
- `field-guide.spec.ts` rewritten for the new shape. 37 passing.

## 2026-07-30 — The field-guide inversion (build spec v2.1)

Content + IA delta on the existing app. The site previously sold with homepage assertion and linked
out to the off-brand Ghost blog for its "point of view". This inverts that: a canonical long-form
page becomes the substantive artifact **on-domain**, and the homepage shrinks to a router.

### Positioning
- Spine is now **the vision gap / data objects / data contracts**. Retired "context debt", the
  threat-voice hero, and "the organizational semantic layer" as *the* headline thesis (ontology /
  semantic layer / knowledge graph remain as supporting vocabulary, chiefly in Layer 02 and offers).

### New route — `/agent-readiness` (the Agent-Readiness Field Guide)
- **Six layers in process order, grouped 2–3–1**: the substrate (01 legible substrate, 02 knowledge
  graph as domain bounds), the build decisions (03 deterministic boundary, 04 workflows from
  observation, 05 single owner of judgment), the loop (06 evals & feedback).
- **Seven tests** — Layer 01 splits into 01a (Vision & principles) and 01b (Vocabulary & contracts)
  and carries two. Each layer/part has a failure pattern, a test, and "Passing the bar".
- Statically generated; reference-document register; quiet mid-page CTA band; pull-quote; bio block.
- New components: `LayerCard.tsx` (nested parts + foregrounded test panel), `OfferCards.tsx`.

### Homepage
- Compressed to hero → thesis ("The vision gap") → engage → closing CTA. Removed the v06
  "Sound familiar?", "It is not the AI. It is the meaning.", "What we do", "What you get",
  "You do not need a megaproject", and "Where the tools fit" sections.

### Nav / footer
- Nav is now **Home · Field Guide · Writing↗ · About · Contact** + the audit CTA; Writing is demoted
  to after Field Guide and remains the only external content link. Footer gains a Field Guide link.

### Offers
- The three offers (`01 · DIAGNOSTIC` / `02 · BUILD` / `03 · RETAINER`) now live **once** in
  `copy.ts` `offers` and render on both `/` and the guide via `OfferCards.tsx`.

### SEO
- Route metadata + a route-specific OG card for the guide; **`TechArticle`** JSON-LD with
  `dateModified` synced to `fieldGuide.updatedISO`; `sitemap.ts` extended to four routes;
  homepage/site OG copy regenerated to the vision-gap framing.

### Tests
- New `field-guide.spec.ts`; `a11y.spec.ts` rewritten for the four routes, the slim home, nav/footer
  guide links, and offer parity; `external-links.spec.ts` now asserts the Ghost point-of-view URL is
  gone and Writing is demoted. Landmark assertions moved from tags to **roles** (the guide nests
  `<header>` inside `<article>`). 38 passing.

### Performance
- Pinned the display face (Fraunces, only ever `font-semibold`) and mono (only ever 400) to static
  instances instead of full variable ranges, and dropped Fraunces' unused `opsz` axis. Font payload
  226 KB → 155 KB; webfont-driven LCP was the only thing below target. Lighthouse on `/`,
  `/agent-readiness`, and `/about`: **96 / 100 / 100 / 100** (was 90–91 on performance).

### Deviations from the spec (deliberate)
- **Footer tagline** kept as "allostasis: stability through change" per the operator, rather than
  spec §0.5's "maintaining stability through change" (which predates the v06 lock).
- **"Updated" line** renders "July 2026" (spec §2's value and the actual edit date) rather than
  §3.1's "August 2026", to avoid post-dating the document.

## 2026-06-23 — Copy repositioning v06 (`redo/semantic-layer`)

Replaced site copy with the v06 brief (`20260623-allostasis-site-copy-v06.md`). Same stack, routes,
nav, 301 redirects, contact field schema, and SMTP API — content/positioning only.

### Positioning
- Reframed from "architecting the organizational semantic layer" to **"your AI gives wrong answers
  because your systems disagree on what your data means — we find where your meaning breaks and make
  it legible."** Lead with the failed-pilot moment; cast a wider net with a symptom list.
- **Locked tagline:** `allostasis: stability through change` (was "maintaining stability through change").

### Home (rebuilt sections)
- New: hero ("Your AI pilot stalled…"), **Sound familiar?** symptom list, **It is not the AI. It is
  the meaning.** explainer, What we do (3 moves), What you get, You do not need a megaproject,
  Where the tools fit, How we engage (**The Audit** / **The Build** + fractional note), closing CTA.
- **Retired the five-layer framework** (signature visual): removed `home.framework`, deleted
  `components/FrameworkLayers.tsx` and the now-unused `lib/text.tsx` (`renderEmphasis`).
- Primary CTA relabeled **"Request an AI Readiness Audit"**; hero secondary **"See why the pilot
  stalled →"** → POV. Page `<title>`s set absolute (no double-branding).

### About / Contact
- About rewritten in first person (Adobe / Planet / Geospan), with a pullquote and closing line.
- Contact headline/intro + `challenge` options repositioned (field schema + API contract unchanged).

### SEO / metadata
- Rewrote per-route titles/descriptions, `siteDescription`, OG image text, and JSON-LD
  (`Person` description + `ProfessionalService` `knowsAbout`) to the v06 positioning.

### Tests
- Updated `a11y.spec.ts` (v06 home assertions, new CTA label) and `external-links.spec.ts`
  (hero secondary "See why the pilot stalled"; removed the retired "Read the writing" link test).
  22 passing.

### Also
- Bumped Next.js 15.4.7 → **15.5.18** to clear Vercel's security gate (latest 15.x patch).

## 2026-05-29 — Semantic-layer redo (`redo/semantic-layer`)

Full content/design/IA redo on top of the existing Next.js + Vercel + SMTP stack (no re-platform).
Implements `docs/allostasis-build-spec.md`.

### Positioning
- Repositioned from "boutique AI studio specializing in knowledge systems" to **architecting the
  organizational semantic layer** (the principles, workflows, vocabulary, and reference knowledge
  agents need to act correctly). Practitioner name resolved everywhere: **Julee Burdekin**.

### Information architecture
- **Consolidated eight routes → three built routes** (`/`, `/about`, `/contact`) plus one external
  **Writing** link to the Ghost blog's Applied AI tag.
- Added **301 redirects** for retired routes (`/specializations`, `/approach`, `/results`,
  `/governance` → `/`; `/engagement` → `/#engage`; `/methods` → external Ghost Applied AI tag).
- New `/about` page. Contact page UI rebuilt around the **unchanged** SMTP API + field schema.
- **No Proof/Results section** (no case study yet) — placeholder JSX comment only.

### Content model
- Restructured `src/content/copy.ts`: added `links` (writing, pov, linkedin), `about`, and `home.framework`
  (the five layers); rewrote `cta`/`nav`/`meta`/`home`/`contact`/`footer`; removed `specializations`,
  `approach`, `results`, `governance`, `engagement`, `methods`, `diagram`, `faq`.

### Design
- Refined **dark-editorial** direction: Fraunces (display) + Newsreader (body) via `next/font`;
  warm ink/paper palette with one Winterberry accent; the five-layer **stack-on-a-foundation**
  signature visual; staggered reveals honoring `prefers-reduced-motion`.

### SEO
- Per-route Metadata API, OpenGraph/Twitter, site-wide `opengraph-image`, `Person` +
  `ProfessionalService` JSON-LD, `sitemap.ts` (3 routes), `robots.ts`, canonical URLs.

### Tests
- Rewrote `.playwright/a11y.spec.ts` for the three routes; added `redirects.spec.ts` and
  `external-links.spec.ts`. All passing.

### Docs
- Rewrote root `README.md`, `docs/ARCHITECTURE_DEVELOPMENT.md`, `docs/README.md`; archived the
  pre-redo architecture guide to `docs/archive/`; added this changelog.

### Preserved (unchanged)
- Vercel deployment pipeline, domain/DNS, SMTP contact API + env vars (`SMTP_*`,
  `MAX_REQUESTS_PER_HOUR`), `@next/mdx` wiring (unused, kept for a future in-house writing move).

### Outstanding TODOs
- OG image uses `next/og`'s built-in font rather than the Fraunces display face (`src/app/opengraph-image.tsx`).

---

## 2025-11 — Vercel migration
Migrated hosting Namecheap (static FTP) → Vercel to enable the server-side contact API; removed
`output: 'export'` from `next.config.mjs`. See [VERCEL-DEPLOYMENT-PLAN.md](VERCEL-DEPLOYMENT-PLAN.md).
