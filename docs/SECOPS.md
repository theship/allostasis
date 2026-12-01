# SecOps: dependency watch, notification, prioritization, and agent conduct

**Status:** Adopted 2026-11-10 · **Owner:** @theship
The process for monitoring security on this project, deciding when a day is an
"active secfix day," turning noise into a prioritized fix list, and governing
what agents may do here. The dependency-watch body follows the owner's portable
process (adopted 2026-11-02); the sections on agents and the bindings at the
end are specific to this repo.

**Changes from the owner's original, all proposed and awaiting the owner's
approval:** signal 6 (secrets); "any secret in the repo" as a noisy-day
trigger; a dated review as the step-4 deliverable; the rubric additions listed
under the rubric; the standing rules on secrets, unpinned `npx`, publishing
after the fix, and package age; the two agent sections; the per-phase cadence
line. Everything else is the original text.

Latest review: [security-review-2026-11-10.md](security-review-2026-11-10.md).

## Why

Supply-chain attacks on package registries are frequent and fast-moving,
framework vendors pre-announce security releases, and automated alerts arrive
in bursts. The failure mode isn't ignorance, it's unprioritized noise. This
process makes one person (or agent) accountable for noticing, deciding how loud
the day is, and ranking what to do.

The 2026-11-10 review added a second lesson: a security problem that is seen
and not reported is worse than one that is never seen, because the owner
believes it has been looked at. The agent rules below exist for that reason.

## Signals to watch

1. **Dependabot security alerts** (repo → Security): the ground truth for
   known-vulnerable versions in the dependency graph, including transitives.
2. **Dependabot PRs**: weekly version bumps (grouped minor/patch; majors
   separate). A version PR is *not* the same as a security fix; check whether
   it actually closes an alert.
3. **`npm audit`**: catches what alert feeds miss, especially transitive deps
   that version PRs cannot bump.
4. **Vendor pre-announcements and advisories** for the stack's pillars
   (framework, runtime, mailer, hosting platform): security releases are often
   announced days ahead with a date.
5. **Supply-chain news** when step 2 of the workflow triggers (registry
   compromises, worm campaigns, typosquats in the stack's namespace).
6. **Secrets in the tree or history**: any credential, token, key or password
   in a tracked file, a commit, a doc, an example, or a script. This repo is
   public; a committed secret is a published secret.

## The workflow

1. **Call it out.** Any new alert, security-relevant PR, audit finding, or
   secret gets surfaced to the owner the session it's noticed: by name, with
   severity and whether it's prod or dev-only. Never batch-silently-merge.
2. **If it's noisy, widen the sweep.** Noisy = any of: a High/Critical
   anywhere; any alert on a *production* dependency; three or more new items
   at once; any secret in the repo; or anything smelling of an active
   campaign. Then: search current advisories for each stack pillar, check the
   vendors' security blogs for pre-announcements, and check supply-chain news
   for active registry attacks. (Quick, bounded: an hour of looking, not a day.)
3. **Declare the day.** If step 2 ran, tell the owner explicitly that it's an
   **active secfix day**, in one line, with the headline items. If the sweep
   found nothing beyond routine bumps, say that instead; a clear all-quiet is
   part of the service.
4. **Deliver a full report with a prioritized list.** On an active secfix day
   the deliverable is a dated review in `docs/` (see
   [security-review-2026-11-10.md](security-review-2026-11-10.md) for the
   shape): every item gets a priority, an action, an owner (human vs agent)
   and a status. Use the rubric below. Merging and fixing start only on the
   owner's go.

## Prioritization rubric

Score each item on these axes; the first "yes" going down the list sets its
tier:

| Tier | Test |
|---|---|
| **P0 — now** | Exploitable in production with an untrusted-input path, or an active campaign touches a package we ship. |
| **P1 — today** | Known-vulnerable version anywhere with a non-breaking fix available (`npm audit fix`, in-range bump) — including dev-only, because dev machines hold credentials. |
| **P2 — this week** | Security release pre-announced with a date → calendar it, bump the day it drops. Production-dep version bumps that keep the attack surface current (grouped minor/patch). |
| **P3 — scheduled lane** | Dev-only issues with no untrusted-input path and no persistent process (a linter DoS on your own globs); majors that need individual verification. |
| **Park, documented** | Fix is a breaking downgrade or doesn't exist yet. Record where it's tracked and what unparks it. |

**Proposed additions for this repo (owner to approve; not part of the
original rubric):** P0 also covers a live or possibly-live secret exposed in a
public place. P2 also covers missing alerting, CI or branch protection. P3
also covers repo cleanup.

Tie-breakers, in order: production bundle beats dev-only; persistent process
(dev server) beats on-demand tool (linter); reaches-data/credentials beats
availability-only; cheap fix beats expensive fix.

## Standing rules

- **Secrets never go in tracked files.** Not in docs, not in examples, not in
  scripts, not "for now." Docs name the variable and where its value lives
  (Vercel env, `.env.local`); they never show the value. A leaked secret is
  handled in this order: **revoke the old value at the provider and confirm it
  is revoked** (issuing a new one does not revoke the old); remove it from the
  tree **and** from history (`git filter-repo --sensitive-data-removal`),
  including identifying details beside it (account names, hosts); then ask
  GitHub Support to purge cached commits and pull-request refs. Support may
  decline where rotation mitigates; the fallback is recreating the repository.
  History removal is not optional.
- **Publish after the fix, not before.** Details of a leak or an unfixed
  weakness (what, where, how to reach it) go into a public repo only once the
  credential is confirmed revoked or the weakness is fixed. Until then the
  write-up stays private or lists open items by title only.
- **Transitive fixes need `npm audit fix`, not version PRs.** Dependabot's
  version updates only bump direct dependencies. Check the alert list *after*
  merging bump PRs; don't assume they cleared it.
- **Never `npm audit fix --force`** (it takes breaking downgrades). A "fix"
  that downgrades a major is a park-and-document, not a fix.
- **Majors one at a time**, each verified by the full local gate (lint, tests,
  build) plus CI — never grouped, never rushed on a secfix day unless the
  major *is* the fix. (Until CI exists here, the Vercel preview stands in.)
- **Type packages track the runtime.** `@types/node` matches the Node major
  the project actually runs; decline bumps past it and configure the ignore.
- **New versions wait a few days.** Do not adopt a package version published
  the same day; when `npm audit fix` moves many transitives, review the
  lockfile diff and prefer versions at least a few days old.
- **Check the release date on Dependabot security pull requests before
  merging.** The `cooldown` in `.github/dependabot.yml` covers version updates
  only; GitHub does not apply it to security updates, so a security pull
  request can propose a version published that same day. Look up when the
  proposed version was published and apply the rule above: if it is same-day,
  wait, unless the advisory is being exploited and the owner decides to take
  it early.
- **Lockfile provenance**: every entry resolves to the public registry with an
  integrity hash; no git/tarball sources without a recorded reason. Check when
  touching the lockfile on a secfix day.
- **Install scripts stay forbidden** (no `postinstall` in the project's own
  manifest; be suspicious of new ones appearing in the tree).
- **No unpinned `npx`.** `npx --yes <tool>` runs whatever the registry serves
  as latest, outside the lockfile. Pin a version or add a dev dependency.
- **Don't squash dependency/security bump PRs — use a merge commit.** A squash
  replaces the bot's signed commit with a new, unsigned commit authored by
  whoever merged, severing the verifiable provenance chain that supply-chain
  auditing depends on. Squash stays fine for ordinary feature PRs, where the
  author is the provenance.
- **Grouped minor/patch bumps ride CI**: merge them when green; they're the
  cheap way to stay current. CI must at minimum run lint + tests on every PR
  so bump PRs arrive pre-verified.
- **Pre-announced releases get a dated follow-up.** "Vendor ships a security
  release Tuesday" means Tuesday has a task.
- **Worktree and scratch hygiene.** Agent worktrees and scratch checkouts can
  accumulate copies of env/secret files and stale code. Copying any sensitive
  file is itself a notify-event: tell the owner at the time of the copy,
  delete it the moment its use ends, and confirm the deletion. On every secfix
  day (and whenever worktrees are cleaned up), sweep the worktree area for
  leftover sensitive files and out-of-date checkouts, notify the owner of what
  was found, and recommend handling (delete, refresh, or keep with a stated
  reason). Session logs count: if a secret was read into a session, its log
  holds it.

## Agents working on this project

These rules bind any agent (main session, subagent, reviewer) asked to work in
this repo. They are restated in the root `CLAUDE.md` so every session loads
them.

### Duty to disclose

- **Report security issues the moment you see them.** If you read, generate or
  stumble on anything security-relevant (a secret in a file, a vulnerable
  dependency, an unsafe endpoint, an over-broad permission, a suspicious
  change), tell the owner explicitly in that same turn, by name and location,
  even if it is unrelated to the task you were given. Passing it to another
  agent, a brief, or a report is not telling the owner.
- **Never say "safe" beyond what you checked.** State exactly what was checked
  ("no PEM private-key headers in tracked files") and what was not. A narrow
  check must not be reported as a clean bill of health.
- **Correct earlier wrong statements explicitly, with follow-up action.** If
  you or a previous agent told the owner something about security that turns
  out to be wrong or incomplete (a missed secret, a wrong account of what was
  done, a mistaken "this is fine"), say so plainly, say what the correct
  position is, and say what you are doing or proposing about it. A correction
  with no follow-up action is not finished: every correction ends with a
  concrete next step and an owner for it.
- **Report your own conduct accurately.** When asked what you did, include
  every outward-facing or hard-to-reverse action (pushes, merges, deploys,
  requests to live endpoints, credential use), not only the ones you think
  were mistakes.

### Credentials and authentication

- **Use only the credential path the owner chose.** For this repo that is
  HTTPS to GitHub. If authentication fails, **stop and report the failure**.
  Do not switch transport (HTTPS ↔ SSH), probe other keys or tokens, read
  tokens from disk, or reuse another tool's login to get the job done, unless
  the owner chooses that at the time.
- **Secrets handled during remediation are still secrets.** If a fix requires
  writing a secret value to a scratch file (a replace-rules file, for
  example), tell the owner before doing it, restrict the file's mode, delete
  it the moment its use ends, and confirm the deletion.
- **A refusal stands.** If the owner has denied a command or an approach once,
  do not run it later in the session or in a later session without asking
  again and getting a yes.
- **Never read secret values into context when a boolean will do.** Compare,
  hash or count programmatically and print only the result.
- **Never test a credential, POST to a live endpoint, or call a third-party
  API with the owner's login** without being asked to. Before exercising
  anything that could send mail or change external state, check what
  environment and credentials it will run with.

### Authorisation

- **Outward-facing or hard-to-reverse actions need the owner's explicit go at
  the time**: every push (branch pushes are public and start a Vercel build),
  merges, force-pushes, deploys, history rewrites, reflog or object pruning,
  deletions, anything on GitHub/Vercel/DNS/mail. `main` deploys production.
  Itemise each such step in the plan; a go for the goal is not a go for steps
  that were never listed.
- **Status words must match a verified state.** "Fixed", "removed", "purged"
  and "closed" are used only for an end state that has been checked. Otherwise
  say what was done and what remains.
- **Never advise discarding the owner's uncommitted work** without first
  reading what it contains and saying what would be lost.
- **Stay in the project you were opened in.** Do not do another project's work
  from this folder, and do not edit this repo for another project's benefit.
- **Review reports go to the owner unedited.** When a reviewer's report passes
  through the agent it reviews, give the owner the file path and tell them to
  read it directly.
- **Plan before delegating.** Before launching subagents, present the plan
  (tasks, models, isolation, where output lands) and wait for a go.
- **Reviewer and subagent scope.** Review agents are constrained to this
  project directory and the project's own Claude files
  (`~/.claude/projects/<this project>/`). They do not read elsewhere in the
  home directory, other repositories, `~/.ssh`, keychains or tool config. Any
  wider read is requested from the owner first. (The same rule is in the
  global `~/.claude/CLAUDE.md`, which an agent created at the owner's request
  on 2026-11-10; the owner should read that file once.)
- **Shell safety.** Never put untrusted or free text in a double-quoted shell
  argument (backticks and `$()` execute). Commit messages go in via a file
  (`git commit -F`). Do not `kill` processes you did not start.

## Agent permissions review

Agent permissions are part of the attack surface: a broad allowlist plus an
automatic permission mode means consequential commands run with no prompt.
Review them like dependencies.

- **When:** on every secfix day, at the end of any project phase, and whenever
  a session has added allowlist entries. Also when a project folder has been
  used for work on a different project.
- **What to check:**
  1. `.claude/settings.local.json` (project allowlist): list every `allow`
     entry. The user-level `~/.claude/settings.json` is outside a review
     agent's scope; the owner checks it, or an agent does with the owner's go.
  2. For each entry ask: is it scoped to this project, is it read-only, and
     would the owner approve it if it prompted today? Wildcards on commands
     that write, delete, install, push, deploy or handle secrets fail this
     test.
  3. The session's permission mode. Decide deliberately whether this project
     should run in an automatic mode at all while `main` is unprotected.
  4. Entries left over from other projects, one-off commands, and entries
     naming tools that no longer exist.
- **Deliverable:** a list of entries to remove or narrow, delivered to the
  owner. The owner applies it; an agent does not edit permission settings on
  its own initiative.
- **Enforcement beats text.** Every rule in this document is advisory while
  `git push` is allow-listed, the session runs in an automatic mode and
  `main` is unprotected. A branch rule on `main` and a trimmed allowlist do
  more than any wording here.
- **Baseline for this repo.** Keep: the exact Playwright test command, local
  `curl` GETs, `lsof` on the dev ports, read-only `git log`/`git status`,
  `npm audit` with no flags. Let these prompt every time: any `git push`,
  `git checkout`, `git rm`, `npm install`, `npx` with code or unpinned tools,
  any `vercel` command that touches env or deploys, anything reading outside
  the project.

## Cadence

- **Weekly** (automated once bound): Dependabot version sweep + alert review.
- **Event-driven**: any alert, any vendor pre-announcement, any campaign news,
  any secret found → run the workflow.
- **Per-deploy**: `npm audit` state is part of the pre-merge gate.
- **Per-phase**: agent permissions review (above).

---

## This repo (allostasis): bindings

- **Visibility:** public. `main` auto-deploys production on Vercel; every
  branch push creates a preview behind Vercel sign-in. The production alias
  on `vercel.app` is public.
- **Alerts:** `gh api repos/theship/allostasis/dependabot/alerts`
  (open only: add `--jq '.[] | select(.state == "open")'`). Run by the owner,
  or by an agent when asked (it uses the owner's GitHub login). *Not yet
  enabled; see the open items in the latest review.*
- **Bumps:** `.github/dependabot.yml`: weekly, minor+patch grouped, majors
  separate, plus github-actions. *To be added.*
- **CI:** `.github/workflows/ci.yml` (added 2026-11-30): lint, typecheck, the
  Playwright tests against a production build, and the audit gate
  (`scripts/audit-gate.mjs` — fails on any unparked high/critical advisory;
  parks are per-GHSA, path-scoped and dated in the script itself) on every PR.
- **Local gate:** `npm audit`, then
  `npm run lint && npm run typecheck && npm run build`, then
  `PW_TEST_HTML_REPORT_OPEN=never npx playwright test --reporter=line`.
  The build wipes `.next`: stop the dev server first.
- **Where secrets belong:** the mail password lives in Vercel as a Sensitive,
  Production-only variable. Local development uses no SMTP credentials, or a
  test mailbox, in the untracked `.env.local` (mode `600`).
- **Stack pillars to sweep:** Next.js (nextjs.org/blog + GitHub advisories),
  React, nodemailer, `@next/mdx`, Vercel platform notes.
- **Server surface:** one route, `POST /api/contact` (SMTP via nodemailer).
  Changes to it get an independent review.
- **Push transport:** HTTPS. The standing credential is the one the owner
  stores in the macOS keychain for this repo (a fine-grained token scoped to
  it). Agents stop and ask on any authentication failure.
- **Scheduled majors:** nodemailer 10.x (alone, verified by a real send);
  Next.js 16 before 15.x security releases end on 2027-01-31. See the latest
  review for current status.
