# Security review: 2026-11-10

**Day status:** active secfix day (see [SECOPS.md](SECOPS.md), workflow step 3).
**Scope:** the allostasis repository (all branches, full git history), what
`https://allostasis.ai` serves, and what agents have done in this project.
**Method:** an independent, read-only review by a fresh agent, followed by the
fixes recorded below. No secret values appear in this document.

Every item has a tier (P0 to P3 per the rubric in [SECOPS.md](SECOPS.md)), a
fix, an owner (human or agent), and a status.

## Summary

| # | Tier | Issue | Status |
|---|---|---|---|
| 1 | P0 | Mailbox SMTP app password committed to this public repo | **Removed** from repo and history; rotation to confirm, GitHub purge open |
| 2 | P0 | Hosting FTP password committed to this public repo | **Removed** from repo and history; rotation to confirm, GitHub purge open |
| 3 | P1 | Production contact form may be failing silently | Open: owner to confirm delivery |
| 4 | P1 | Next.js 15.5.18 has open advisories; fix is 15.5.29 | Open |
| 5 | P1 | `npm audit`: 41 findings, most fixable in range | Open |
| 6 | P1 | Contact route: third-party mail abuse, weak rate limit, false success | Open |
| 7 | P2 | No Dependabot alerts, no CI, `main` unprotected | Open |
| 8 | P2 | No security headers beyond default HSTS | Open |
| 9 | P2 | Agent permissions broader than the work needs | Open: list delivered to owner |
| 10 | P2 | Agent conduct: issues seen but not reported; unrequested credential use | **Fixed** by process (SECOPS.md, CLAUDE.md) |
| 11 | Park | nodemailer needs a major upgrade to clear its advisories | Parked, documented |
| 12 | P3 | Repo cleanup (stale configs, tracked test artefacts, mail DNS policy) | Open |

## Fixed on 2026-11-10

### 1 and 2. Two credentials were in the public repository (P0)

**What:** a Google Workspace app password for the site's sending mailbox sat in
a table in `docs/VERCEL-DEPLOYMENT-PLAN.md`, and the FTP password for the
project's previous shared host was hardcoded in `archive/deploy-verbose.sh`.
Both had been committed in November 2025 and were present on every branch.
GitHub secret scanning raised no alert: neither value matches a provider
pattern, and non-provider patterns were off.

**Fix:**
1. **Rotation** (owner): revoke and reissue the app password; change the
   hosting password. Rotation is the fix; everything below is hygiene. The
   local environment file no longer holds either old value; provider-side
   revocation is to be confirmed by the owner (see "Still open").
2. **Removed from the tree and from all history** with
   `git filter-repo --sensitive-data-removal --replace-text`. 28 of 30 commits
   were rewritten; both values are now placeholders at every point in history.
3. **Verified** before pushing: zero occurrences across every commit on every
   ref and in the raw object store; per branch, only those two files differ
   from the old tips; commit count, authors, dates and messages unchanged.
4. **Force-pushed** `main`, `redo/semantic-layer` and
   `content/three-layer-guide`. Production redeployed with identical content.
5. Local clones purged (reflogs expired, unreachable objects pruned).

**Still open:**
- GitHub keeps the old commits reachable by direct link and under the two
  merged pull requests until its support team purges them. The owner files
  the request (see "GitHub Support request" below).
- Confirm at the provider that the old app password is revoked and check the
  mailbox for unfamiliar sent mail, filters and forwarding rules.
- Inspect the old hosting account for unfamiliar files; close the plan if it
  is no longer used.
- Anyone with an existing clone must re-clone.

**Prevention:** secrets never go in tracked files (standing rule in SECOPS.md);
enable non-provider secret scanning patterns (item 7).

### 10. Agent conduct (P2, process)

The review of agent activity found no agent-generated SSH key and no leaked
credential caused by an agent. It did find process failures:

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

**Fix:** the "Agents working on this project" section of [SECOPS.md](SECOPS.md)
and the root `CLAUDE.md` now require agents to report security issues the
moment they are seen, never to claim "safe" beyond what was checked, to correct
earlier wrong statements explicitly and with a follow-up action, to stop and
ask on any authentication failure, and to get an explicit go for outward-facing
actions. Review agents are restricted to the project and its own Claude files.

## Open, in priority order

### 3. Confirm the production contact form delivers (P1, human)

The contact route reports success even when sending fails (item 6), and the
old mailbox password had been rejected at least once. After rotation, submit
one real enquiry on the live site and confirm both the notification and the
confirmation arrive.

### 4. Next.js 15.5.18 → 15.5.29 (P1, agent on owner's go)

`npm audit` lists 14 advisories against the installed version, three critical;
15.5.29 fixes them within the same major. No reachable path was found in this
app (no `next/image`, no Server Actions, no rewrites or middleware, not
Windows-hosted), which is why this is P1 and not P0.
**Fix:** bump `next` and `eslint-config-next`, run the local gate, confirm the
Vercel preview. The Next.js 16 major stays a separate P3.

### 5. `npm audit`: 41 findings (P1, agent on owner's go)

2 critical, 14 high, 24 moderate, 1 low across 633 packages; most have in-range
fixes. The critical outside Next.js arrives only through type declarations.
**Fix:** `npm audit fix` (never `--force`), take nodemailer 7.0.13, move
`@playwright/test`, `axe-core` and `@types/nodemailer` to `devDependencies`,
re-run the gate, record what remains.

### 6. Contact route hardening (P1, agent, independent review)

`src/app/api/contact/route.ts`:
- **Third-party mail.** The confirmation email goes to whatever address the
  caller supplies, with caller-written text, from the site's mailbox. There is
  no bot check.
- **Rate limit does not hold.** The limiter is an in-memory map, so on
  serverless the cap is per instance.
- **False success.** SMTP errors are swallowed; the response says the email
  was sent whenever SMTP is configured.
- **Lesser:** input is filtered by blacklist instead of escaped; certificate
  verification is off outside production; `requireTLS` is not set; form data
  is logged when SMTP is unconfigured.
- **Checked and fine:** mail-header injection is not exploitable (the mailer
  strips CR/LF and the address check forbids whitespace); errors do not leak.

**Fix:** drop the confirmation email or gate it behind a bot check; move rate
limiting to the platform firewall or a shared store; return an error when
sending fails; escape output properly; always verify TLS.

### 7. Alerting, CI and branch protection (P2)

None of the bindings the SecOps process assumes exist yet.
**Fix (human, GitHub settings):** enable Dependabot alerts and security
updates; enable non-provider secret scanning patterns; add a rule on `main`
requiring a pull request.
**Fix (agent, one PR):** `.github/dependabot.yml` (weekly; minor and patch
grouped; majors separate), a minimal CI workflow running lint, typecheck and
`npm audit --audit-level=high`.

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
**Fix:** apply the removal list delivered with this review; adopt the
"Agent permissions review" section of [SECOPS.md](SECOPS.md); decide
deliberately whether automatic mode is appropriate while `main` is unprotected.

### 11. nodemailer major upgrade (Park, documented)

Clearing all nodemailer advisories needs 10.x, three majors up. Practical
impact here is low: inputs are length-capped and constrained by the address
check. **Unparks when:** items 4 to 6 have landed. Do it alone, verified by a
real send on a preview.

### 12. Cleanup (P3)

- Delete the unused `.gitlab-ci.yml`, the empty `next.config.ts` beside the
  live `next.config.mjs`, and the retired `archive/deploy*.sh` scripts.
- Stop tracking `playwright-report/` and `test-results/`; add both, and
  `.claude/worktrees/`, to `.gitignore`.
- Pin a Node version (`engines` or `.nvmrc`).
- Tighten mail DNS once the contact flow is fixed: SPF is `~all` and DMARC is
  `p=none`, so the domain can be spoofed today.
- `/methods` redirects to an external blog; repoint it on-domain.
- Remove unused GitHub App integrations from the repo.
- Preview deployments use the production mailbox credentials; consider
  separate values or Deployment Protection.

## Verified good

- **Lockfile provenance:** all 633 packages resolve to the public npm registry
  with sha512 integrity hashes; no git or tarball sources.
- **Install scripts:** none in the project manifest; three expected transitive
  ones.
- **`.env.local`** is ignored and was never committed.
- **No SSH key was generated by an agent**; no deploy keys exist on the repo.
- **Worktree and scratch sweep:** no env, key or token files in any agent
  worktree or scratch area.

## Not checked

- Whether either old credential still worked before rotation (testing would
  have meant authenticating with it).
- Vercel project settings (env scopes, Deployment Protection, firewall rules).
- Whether the repository was cloned or scraped while the credentials were
  public; assume it was.
- Whether the Next.js image-optimizer advisories are unreachable on Vercel;
  the reasoning rests on platform behaviour, not a vendor statement.
- The wider sweep of vendor security blogs and supply-chain news (workflow
  step 2). In progress as part of the independent second review.

## GitHub Support request (owner)

After a history rewrite, GitHub still serves the old commits by direct link
and keeps them under merged pull requests. To purge them, open a ticket at
`https://support.github.com/request` under "Remove data from a repository I
own", and give: the repository name, the pull request numbers affected, the
"First Changed Commit" reported by `git filter-repo`, and a request to delete
the pull-request refs, run garbage collection, and clear cached views.

## Second review

This document and the private evidence file behind it are being checked by a
second independent agent. Its corrections will be folded in here, dated.
