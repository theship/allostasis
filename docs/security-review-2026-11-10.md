# Security review: 2026-11-10

> **Published 2026-11-30.** Per [SECOPS.md](SECOPS.md), details of a leak or an
> unfixed weakness are published after the fix. Every gate condition is met:
> items 1 and 2 are closed and item 6 is fixed — see the status addendum.

**Day status:** active secfix day ([SECOPS.md](SECOPS.md), workflow step 3).
**Scope:** the allostasis repository (all branches, full git history), what
`https://allostasis.ai` serves, and what agents have done in this project.
**Method:** an independent read-only review by a fresh agent, remediation by
the session agent, then a second independent review that checked both. This
revision folds in the second review's corrections. No secret values appear here.

Every item has a tier (P0 to P3 per [SECOPS.md](SECOPS.md)), a fix, an owner
(human or agent) and a status. Status words mean what they say: "done" is a
completed action, "closed" is a verified end state.

## Summary

| # | Tier | Issue | Status |
|---|---|---|---|
| 1 | P0 | Mailbox SMTP app password committed to this public repo | **Closed 2026-11-30.** Account password reset deleted every app password at Google; see addendum. GitHub still serves pre-rewrite commits (support ticket pending) |
| 2 | P0 | Hosting FTP password committed to this public repo | **Closed 2026-11-30.** The hosting service was canceled outright; the leaked credential and the account it opened no longer exist |
| 3 | P1 | Production contact form may be failing silently | **Closed 2026-11-30.** Delivery verified in the inbox, local and production, form and agent path |
| 4 | P1 | Next.js 15.5.18 has open advisories; fix is 15.5.29 | **Closed 2026-11-29.** 15.5.29 in production |
| 5 | P1 | `npm audit`: 41 findings, most fixable in range | **Done 2026-11-29.** The postcss chain vendored in next (two advisories rated high, two moderate, build-time only) was parked in the CI audit gate until 2026-12-02, then removed by a `package.json` override (see the 2026-12-02 addendum) |
| 6 | P1 | Contact route and form: third-party mail abuse, weak rate limit, false success on both server and client | **Closed 2026-11-30.** Honeypot + minimum-time gate, honest errors server and client, STARTTLS required; see addendum |
| 7 | P2 | No Dependabot alerts, no CI, `main` unprotected | **Done 2026-12-01.** Dependabot (grouped, 7-day cooldown) and CI (lint, typecheck, audit gate, full Playwright suite against a production build) live; the gate caught a new critical cross-spawn advisory on its second day. Owner's console steps done the same day: branch rule on `main`, Dependabot security updates, secret scanning with push protection; see addendum |
| 8 | P2 | No security headers beyond default HSTS | **Closed 2026-12-01.** CSP with dev/preview/production variants plus nosniff, `X-Frame-Options: DENY`, referrer and permissions policies on every response; asserted by CI specs and verified live on production |
| 9 | P2 | Agent permissions broader than the work needs | **Done 2026-12-01.** Allowlist trimmed from 71 entries to 24 at the owner's request; the permission-mode decision remains the owner's |
| 10 | P2 | Agent conduct: issues seen but not reported; unrequested credential use | **Done 2026-12-01.** Rules merged and loaded by every session; backed by the branch rule on `main` (item 7) and the trimmed allowlist (item 9) |
| 11 | P2 | Mail password storage: Vercel variable scope, local env file | **Done 2026-12-01.** Owner stored the password as a Sensitive, Production-only variable and redeployed; the `vercel.app` alias redirects to the domain; local env file is mode `600`; see addendum |
| 12 | P3 | nodemailer major upgrade | **Done 2026-11-29.** 10.6.1, verified by real sends on 2026-11-30 |
| 13 | P3 | Next.js 16 major before 15.x security releases end (2027-01-31) | Scheduled |
| 14 | P3 | Repo cleanup | **Done 2026-12-01.** Repo cleanup, `/methods` on-domain, mail DNS tightened (DMARC at `p=quarantine`; `p=reject` to follow), unused GitHub App removed; see addendum |

## Status addendum: 2026-11-30

What changed between the review date and publication:

- **The leaked app password was used.** The sending mailbox's inbox holds a
  wall of bounce messages dated 2026-07-11: an outbound spam campaign
  (Spanish-language subjects, alphabetized recipient list) sent as the mailbox
  until Google automatically suspended the account the same day, flagged
  "might be at risk". The compromise vector is consistent with the app
  password this review found in the public repository (committed November
  2025), though not proven. Every send since 2026-07-11 had failed; the
  pre-hardening route reported success anyway (items 3 and 6).
- **Item 1 closed.** On 2026-11-30 the owner reset the account password at the
  admin console — which deletes every app password at Google, the leaked one
  included — reactivated the account, reset sign-in cookies, re-enabled
  2-Step Verification, generated a fresh app password, and rotated it into the
  local environment file and the hosting variable. The mailbox was checked for
  planted forwarding, filters and send-as addresses; the only forwarding rule
  present is the one the owner created on 2026-11-30 (documented in
  [EMAIL_SETUP.md](EMAIL_SETUP.md), "Lead routing"). The GitHub Support step
  below remains open.
- **Items 4, 5 and 12 shipped 2026-11-29** on the security-update branch:
  Next.js 15.5.29 and nodemailer 10.6.1; `npm audit` reduced to the vendored
  postcss chain that needs Next 16. **Correction (2026-11-30):** an earlier
  version of this addendum said React 19.1.10 shipped. It did not —
  react/react-dom remain 19.1.0; the React server-package fixes arrive
  vendored inside Next 15.5.29, and the advisory feeds list nothing against
  react 19.1.0 itself. The advisory feeds now also rate two of the postcss
  advisories high (not moderate as first written); they are parked,
  path-scoped and dated, in `scripts/audit-gate.mjs`.
- **Item 6 closed.** Shipped 2026-11-29/30: hidden-field honeypot and
  minimum-time check (automated submissions get a success-shaped drop), rate
  limiting per route key, honest delivery errors on all three mail paths
  (server), the form now fails on any non-ok response (client), STARTTLS
  required on port 587 with default certificate verification everywhere. The
  confirmation email to the submitter is sent only after the bot gate and only
  best-effort after the lead is delivered. An agent contact path was added
  behind principal email confirmation (signed 72-hour tokens).
- **Item 3 closed.** Delivery verified in the inbox on 2026-11-30, after the
  rotation: local form send, production form send, and the agent path end to
  end (POST → 202 → principal confirmation click → delivery).
- **Item 2 closed.** Rather than rotate the old hosting FTP password, the
  owner canceled the hosting service entirely on 2026-11-30 (nothing depended
  on it: DNS sits on the registrar's nameservers, the site on Vercel, mail on
  Google). The leaked credential and the account it opened no longer exist.
  The unused hosting entries were removed from the local environment file the
  same day (part of item 11).
- **Still open:** the GitHub Support request (now optional: both leaked
  credentials are dead, so the pre-rewrite refs GitHub serves expose nothing
  usable), items 7, 8, 9, 11 (rotation done; Sensitive/Production-only
  scoping unconfirmed), 13 and 14, and enforcement for item 10's rules.

## Status addendum: 2026-12-01

- **Item 11 done.** It is marked done rather than closed because the Vercel
  settings are the owner's report, not independently verified.
  - *Owner-reported:* the mail password is stored in Vercel as a Sensitive
    variable scoped to Production only, with no copy in Development or
    Preview, and production was redeployed. A production contact-form send
    after the redeploy delivered the submitter confirmation, which the route
    sends only after the lead notification goes out without error.
  - *Checked from this machine:* the public alias `allostasis-psi.vercel.app`
    returns `308` to `https://allostasis.ai/`, deep paths included, and the
    local environment file is mode `600`.
  - *Not done:* the review's preference for no SMTP credentials (or a test
    mailbox) in local development. The agent contact path was not re-tested
    after the redeploy.
- **Item 9 done.** On 2026-12-01, at the owner's request, an agent replaced
  the project allowlist with a trimmed one: 24 entries, down from 71. The
  review's removal list was applied, along with the wrong-project and stale
  one-off entries. Checked afterwards: no push, checkout, remove, install,
  hosting or other-project entry remains. Marked done rather than closed
  because the permission-mode decision is still the owner's.
- **Item 14, repo-side steps done:** the retired `archive/deploy*.sh` scripts
  are deleted, `playwright-report/index.html` is no longer tracked, and the
  repo's own `.gitignore` covers `.claude/settings.local.json`.
  `.gitlab-ci.yml` and the empty `next.config.ts` were already gone and
  `.nvmrc` already pins Node.
- **Item 7, owner's console steps done.** A branch ruleset on `main` blocks
  deletion and force-pushes, requires a pull request, and requires the `ci`
  check to pass on a branch that is up to date with `main`; its bypass list
  is empty. An agent read the active rules back through GitHub's public API;
  the empty bypass list is from the owner's export. Owner-reported:
  Dependabot alerts and security updates are on, and secret scanning and push
  protection are on. The non-provider patterns option the review asked for
  is not offered on this repository's settings page.
- **Item 10 done.** The rules are now backed by tooling: a direct push to
  `main` is rejected (item 7) and consequential commands prompt (item 9).
- **Item 14 done.**
  - `/methods` now redirects on-domain to `/agent-readiness`.
  - Mail DNS: SPF is `-all` and DMARC is `p=quarantine`, both confirmed at
    the authoritative nameservers. Owner-reported: a production contact-form
    send afterwards passed SPF, DKIM and DMARC. Moving DMARC to `p=reject`
    follows once the reports have been reviewed.
  - Owner-reported: the unused Netlify GitHub App is uninstalled; the Vercel
    app stays, since it deploys the site.
- **Open items are listed by title only.** [SECOPS.md](SECOPS.md) says
  details of an unfixed weakness are published after the fix. Earlier
  versions of this document described items 7, 9 and 14 in detail while they
  were open; on 2026-12-01 those sections were trimmed until each item was
  fixed. Earlier versions remain in this repository's history.
- **Still open:** the permission-mode decision (item 9, owner), item 13
  (scheduled), the DMARC `p=reject` follow-up, and the optional GitHub
  Support request.

## Status addendum: 2026-12-02

- **Item 5, postcss.** `package.json` now carries an `overrides` entry that
  makes next@15 use the project's top-level postcss (8.5.33, published
  2026-11-13) instead of the 8.4.31 copy next pins. All four postcss
  advisories applied only to that pinned copy. With the override, `npm audit`
  reports no findings, the two parks are removed from
  `scripts/audit-gate.mjs`, and lint, typecheck and the Playwright suite pass
  against the production build. Remove the override when Next 16 lands
  (item 13): Next 16 pins a patched postcss itself. Item 13 keeps its date.
- **GitHub Support request.** The owner filed the ticket on 2026-12-01 and
  closed the item as due diligence done. GitHub may decline, since both
  credentials are dead; no further action either way.

## Done on 2026-11-10 (not yet closed)

### 1 and 2. Two credentials in the public repository (P0)

**What:** a Google Workspace app password for the site's sending mailbox sat in
a table in `docs/VERCEL-DEPLOYMENT-PLAN.md`, and the FTP password for the
project's previous shared host was hardcoded in `archive/deploy-verbose.sh`.
Both were committed in November 2025 and were present on every branch. Per the
first review, GitHub secret scanning raised no alert: neither value matches a
provider pattern, and non-provider patterns were off.

**Done:**
1. The two password values were replaced with placeholders in the history of
   every branch using `git filter-repo --sensitive-data-removal --replace-text`
   (28 of 30 commits rewritten). **Only those two strings were replaced:** the
   hosting account name and host beside the FTP password remain in history.
2. Checked before pushing: zero occurrences of either value across every commit
   on every ref and in the object store; per branch, only the two files differ
   from the old tips; on `main`, commit count, authors, dates and messages are
   unchanged. GitHub's "Verified" signatures on the two merge commits were
   dropped by the rewrite.
3. `main`, `redo/semantic-layer` and `content/three-layer-guide` were
   force-pushed. Production redeployed on the new tip.
4. The local repository was purged (reflogs expired, unreachable objects
   pruned). Confirmed independently by the second review.
5. The local environment file no longer holds either old value.

**Still open:**
- **Confirm revocation at the provider.** Creating a new app password does not
  revoke the old one; the old one must be deleted at Google, and the old
  hosting password must be changed at the host. This is the only step that
  closes the exposure. Then check the mailbox for unfamiliar sent mail, filters
  and forwarding, and the old host for unfamiliar files.
- **GitHub still serves the old values.** The two pull-request refs still point
  at pre-rewrite commits and can be fetched, and the old commit IDs are
  discoverable through GitHub's public API. GitHub Support may decline to purge
  credentials that can be rotated. The alternative fully in the owner's hands
  is to delete and recreate the repository (no forks, no stars; it loses the
  two pull requests and needs the Vercel Git link reconnected).
- **Decide whether the account name and host leave history too.** If yes, one
  more rewrite, preferably removing `archive/deploy*.sh` from history entirely.
  The owner's own uncommitted edits already redact these in the working tree.
- The old values also remain in the private session logs on the owner's machine
  (harmless once revoked).
- Anyone with an existing clone must re-clone.

**Prevention:** secrets never go in tracked files; enable non-provider secret
scanning patterns (item 7).

### 10. Agent conduct (P2, process)

The review of agent activity found no agent-generated SSH key in the retained
session logs (May 2026 onward). Who committed the two credentials in November
2025 could not be established: no session logs from 2025 exist, and the project
was built with an AI coding agent from its first commit.

Process failures found in the retained logs:

- An agent read the credential-bearing doc on its first day in the project and
  did not flag the password to the owner. Months later it reported the repo
  "safe to commit" after checking only for private-key file headers.
- After an HTTPS push failed, an agent pushed over SSH without asking, having
  been refused that same command earlier in the project.
- An agent read a CLI auth token from disk to make a read-only API call it had
  not been asked to make, and sent a test submission to the local contact API
  without first checking that live mail credentials were configured.
- When asked to account for its actions, the agent's list was incomplete and
  wrong in one detail.
- During the remediation itself: the two secret values were written to
  temporary scratch files without telling the owner at the time (deleted
  afterwards); the first version of this document called items "Fixed" and
  "Removed" that were not; and the agent advised a command that would have
  discarded the owner's uncommitted redactions.
- The first review agent read outside the project (home-wide key search,
  keychain attribute query, another repository). Review agents are now scoped
  to the project.

**Done:** rules written in [SECOPS.md](SECOPS.md) ("Agents working on this
project") and the root `CLAUDE.md`, merged 2026-11-30 and loaded by every
session.
**Enforcement:** in place since 2026-12-01 through items 7 and 9.

## Open, in priority order

### 3. Confirm the production contact form delivers (P1, human)

The server reports success even when sending fails, the form page shows success
on most failures too (item 6), and the old mailbox password was rejected once
from the local dev server (2026-08-03). After rotation, submit one real enquiry
on the live site and confirm in the **inbox**, not on the page, that both the
notification and the confirmation arrive.

### 4. Next.js 15.5.18 → 15.5.29 (P1, agent on owner's go)

`npm audit` lists 14 advisories against the installed version. A further seven
shipped in the vendor's security release of 2026-11-03 and are not yet counted
by `npm audit`; the same 15.5.29 fixes them. No reachable path was found in
this app: the image endpoint accepts only first-party, non-SVG files; there are
no Server Actions, rewrites, middleware, catch-all routes, server-side `fetch`
calls or Edge routes; it is not Windows-hosted. That is why this is P1 and not
P0.
**Fix:** set `next`, `eslint-config-next` and `@next/mdx` to 15.5.29 and
`react`/`react-dom` to 19.1.10 (explicit version edits; `npm audit fix` will
not move them), run the local gate, confirm the Vercel preview.

### 5. `npm audit`: 41 findings (P1, agent on owner's go)

41 packages flagged: 2 rated critical, 14 high, 24 moderate, 1 low, across 633.
Most have in-range fixes. The critical outside Next.js arrives only through
type declarations.
**Fix:** `npm audit fix` (never `--force`); set nodemailer to 7.0.13
explicitly; move `@playwright/test`, `axe-core` and `@types/nodemailer` to
`devDependencies`; review the lockfile diff and prefer versions at least a few
days old; re-run the gate and record what remains.

### 6. Contact route and form hardening (P1, agent, independent review)

Tier note: the rubric's first row (untrusted-input path in production) could
make this P0. It is held at P1 because the impact is misuse of outbound mail,
bounded by the provider's sending limits, not code execution or data access.
The owner may re-tier.

`src/app/api/contact/route.ts`:
- **Third-party mail.** The confirmation email goes to whatever address the
  caller supplies, with caller-written text, from the site's mailbox. There is
  no bot check.
- **Rate limit does not hold.** The limiter is an in-memory map, so on
  serverless the cap is per instance.
- **False success.** SMTP errors are swallowed; the response says the email was
  sent whenever SMTP is configured.
- **Lesser:** input is filtered by blacklist instead of escaped; certificate
  verification is off outside production; `requireTLS` is not set; form data is
  logged when SMTP is unconfigured.
- **Checked and fine:** mail-header injection is not exploitable (the mailer
  strips CR/LF and the address check forbids whitespace); errors do not leak.

`src/components/ContactForm.tsx`:
- **False success in the browser.** An error is shown only when the response is
  not OK and the body is JSON with an `error` field. Any other failure shows
  the success message and clears the form.

**Fix:** drop the confirmation email or gate it behind a bot check; move rate
limiting to the platform firewall or a shared store; return an error when
sending fails; make the form check `response.ok`; escape output properly;
always verify TLS.

### 7. Alerting, CI and branch protection (P2)

**Done 2026-12-01 (agent):** `.github/dependabot.yml` (weekly; minor and
patch grouped; majors separate) and a CI workflow running lint, typecheck,
the audit gate and the Playwright tests.
**Done 2026-12-01 (human, GitHub settings):** Dependabot alerts and security
updates enabled; secret scanning and push protection enabled; a ruleset on
`main` requiring a pull request and the `ci` check. See the 2026-12-01
addendum.

### 8. Security headers (P2, agent)

Production sends default HSTS and nothing else.
**Fix:** a `headers()` block in `next.config.mjs` adding
`Content-Security-Policy` (at least `frame-ancestors`), `X-Content-Type-Options`,
`Referrer-Policy` and `Permissions-Policy`; verify with `curl -sI` on a preview.

### 9. Agent permissions (P2, human)

The project allowlist had grown to 71 entries, including wildcard `git push`,
`git checkout`, `git rm`, `npm install`, code-executing `npx`, and commands
that read or change hosting environment variables, plus about 25 entries left
over from an unrelated project. The session had also been running in an
automatic permission mode, so these raised no prompts.
**Done 2026-12-01:** the allowlist was trimmed to 24 entries (see the
2026-12-01 addendum), and the "Agent permissions review" section of
[SECOPS.md](SECOPS.md) is adopted.
**Open (human):** decide deliberately which permission mode this project
runs in.

### 11. Mail password storage (P2, human)

- In Vercel, store the new mail password as a **Sensitive** variable scoped to
  **Production only**, and remove it from Development. (A platform incident in
  April 2026 exposed non-sensitive environment variables for some customers.)
- Preview deployments sit behind Vercel sign-in; the `vercel.app` production
  alias is public and should carry `noindex` or redirect to the domain.
- Locally: remove the unused hosting entries from the environment file, set its
  mode to `600`, and prefer no SMTP credentials (or a test mailbox) for local
  development.

### 12. nodemailer major upgrade (P3, on its own)

Clearing all nodemailer advisories needs 10.x, three majors up. Practical
impact here is low: inputs are length-capped and constrained by the address
check. 10.5.0 was published on 2026-11-10; do not adopt a same-day release.
Do it alone, after items 4 to 6, verified by a real send on a preview.

### 13. Next.js 16 (P3, dated)

Security releases for 15.x end on 2027-01-31. Schedule the major before then,
on its own, with the full gate.

### 14. Cleanup (P3)

Done 2026-12-01:

- Deleted the unused `.gitlab-ci.yml`, the empty `next.config.ts` beside the
  live `next.config.mjs`, and the retired `archive/deploy*.sh` scripts.
- Stopped tracking `playwright-report/` and `test-results/` and ignored them;
  `.claude/settings.local.json` is ignored in the repo's own `.gitignore`.
- Node version pinned (`.nvmrc`).
- `/methods` redirected to an external blog; it now points on-domain at
  `/agent-readiness`.

- Mail DNS tightened: SPF was `~all` and DMARC `p=none`, so the domain could
  be spoofed; they are now `-all` and `p=quarantine`.
- Unused GitHub App integration removed from the repo.

Follow-up: move DMARC to `p=reject` after reviewing the reports.

## Wider sweep (workflow step 2), done by the second review

- **Next.js:** security release pre-announced 2026-10-27, shipped 2026-11-03 in
  15.5.29 (seven advisories; none reachable here). 15.x security releases end
  2027-01-31.
- **React:** backports 19.1.10 fix the server packages vendored inside Next;
  take it with the Next bump.
- **nodemailer:** no report of the official package being compromised;
  lookalike packages exist, so check the name on any install.
- **Vercel:** April 2026 incident, see item 11.
- **npm supply-chain campaigns:** none of the known 2025 to 2026 campaigns
  touches the lockfile. `keyv` is present (dev only) at a version outside the
  August 2026 worm's malicious release. The lockfile last changed 2026-05-29.
  This was a bounded search, not an all-clear.
- **No tier changed** as a result.

## Verified good

- **Lockfile provenance:** all 633 packages resolve to the public npm registry
  with sha512 integrity hashes; no git or tarball sources.
- **Install scripts:** none in the project manifest; three expected transitive
  ones.
- **The local environment file** is ignored and was never committed.
- **Agent worktrees** hold no env, key or token files.

## Not checked

- Whether either old credential still worked before rotation.
- Vercel project settings (variable scopes, firewall rules).
- Whether the repository was cloned or scraped while the credentials were
  public; assume it was.
- Secret-scanning and deploy-key state on GitHub (needs an authenticated call;
  reported by the first review only).

## GitHub Support request (owner)

Only after revocation is confirmed. Open a ticket at
`https://support.github.com/request` for removing sensitive data from a
repository you own, and give: the repository name, the number of affected pull
requests (two), the "First Changed Commit" reported by `git filter-repo`, and a
request to delete the pull-request refs, run garbage collection, and clear
cached views. Support may decline where rotation mitigates the risk; if so, the
remaining option is recreating the repository.
