# SecOps: dependency watch, notification, prioritization, and agent conduct

**Status:** Adopted 2026-11-10 · **Owner:** @theship
The process for monitoring security on this project, deciding when a day is an
"active secfix day," turning noise into a prioritized fix list, and governing
what agents may do here. The dependency-watch body follows the owner's portable
process (first adopted in the `localprojects` repo, 2026-11-02); the sections on
agents and the bindings at the end are specific to this repo.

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
| **P0: now** | A live or possibly-live secret is exposed; or exploitable in production with an untrusted-input path; or an active campaign touches a package we ship. |
| **P1: today** | Known-vulnerable version anywhere with a non-breaking fix available (`npm audit fix`, in-range bump), including dev-only, because dev machines hold credentials. |
| **P2: this week** | Security release pre-announced with a date → calendar it, bump the day it drops. Production-dep version bumps that keep the attack surface current (grouped minor/patch). Missing alerting, CI or branch protection. |
| **P3: scheduled lane** | Dev-only issues with no untrusted-input path and no persistent process; majors that need individual verification; cleanup. |
| **Park, documented** | Fix is a breaking downgrade or doesn't exist yet. Record where it's tracked and what unparks it. |

Tie-breakers, in order: production bundle beats dev-only; persistent process
(dev server) beats on-demand tool (linter); reaches-data/credentials beats
availability-only; cheap fix beats expensive fix.

## Standing rules

- **Secrets never go in tracked files.** Not in docs, not in examples, not in
  scripts, not "for now." Docs name the variable and where its value lives
  (Vercel env, `.env.local`); they never show the value. A leaked secret is
  fixed by **rotation first**, then removal from the tree **and** from history
  (`git filter-repo --sensitive-data-removal`), then a request to GitHub
  Support to purge cached commits and pull-request refs. History removal is
  not optional.
- **Transitive fixes need `npm audit fix`, not version PRs.** Dependabot's
  version updates only bump direct dependencies. Check the alert list *after*
  merging bump PRs; don't assume they cleared it.
- **Never `npm audit fix --force`** (it takes breaking downgrades). A "fix"
  that downgrades a major is a park-and-document, not a fix.
- **Majors one at a time**, each verified by the full local gate plus the
  Vercel preview; never grouped, never rushed on a secfix day unless the major
  *is* the fix.
- **Lockfile provenance**: every entry resolves to the public registry with an
  integrity hash; no git/tarball sources without a recorded reason. Check when
  touching the lockfile on a secfix day.
- **Install scripts stay forbidden** (no `postinstall` in the project's own
  manifest; be suspicious of new ones appearing in the tree).
- **No unpinned `npx`.** `npx --yes <tool>` runs whatever the registry serves
  as latest, outside the lockfile. Pin a version or add a dev dependency.
- **Don't squash dependency/security bump PRs; use a merge commit.** A squash
  replaces the bot's signed commit with a new, unsigned one and severs the
  provenance chain.
- **Pre-announced releases get a dated follow-up.** "Vendor ships a security
  release Tuesday" means Tuesday has a task.
- **Worktree and scratch hygiene.** Agent worktrees and scratch checkouts can
  accumulate copies of env/secret files and stale code. Copying any sensitive
  file is itself a notify-event: tell the owner at the time of the copy,
  delete it the moment its use ends, and confirm the deletion. On every secfix
  day (and whenever worktrees are cleaned up), sweep the worktree area for
  leftover sensitive files and out-of-date checkouts, and report what was
  found.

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
  tokens from disk, or reuse another tool's login to get the job done.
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
  the time**: pushes to `main`, merges, force-pushes, deploys, history
  rewrites, deletions, anything on GitHub/Vercel/DNS/mail. `main` deploys
  production.
- **Plan before delegating.** Before launching subagents, present the plan
  (tasks, models, isolation, where output lands) and wait for a go.
- **Reviewer and subagent scope.** Review agents are constrained to this
  project directory and the project's own Claude files
  (`~/.claude/projects/<this project>/`). They do not read elsewhere in the
  home directory, other repositories, `~/.ssh`, keychains or tool config. Any
  wider read is requested from the owner first. (The owner applies this rule
  to all projects through the global `~/.claude/CLAUDE.md`.)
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
  1. `.claude/settings.local.json` (project allowlist) and
     `~/.claude/settings.json` (user level): list every `allow` entry.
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
  branch push creates a public preview.
- **Alerts:** `gh api repos/theship/allostasis/dependabot/alerts`
  (open only: add `--jq '.[] | select(.state == "open")'`). *Not yet enabled;
  see the open items in the latest review.*
- **Bumps:** `.github/dependabot.yml`: weekly, minor+patch grouped, majors
  separate, plus github-actions. *To be added.*
- **CI:** `.github/workflows/ci.yml`: lint, typecheck and
  `npm audit --audit-level=high` on every PR. *To be added; today the only PR
  check is the Vercel build.*
- **Local gate:** `npm run lint && npm run typecheck && npm run build`, then
  `PW_TEST_HTML_REPORT_OPEN=never npx playwright test --reporter=line`.
  The build wipes `.next`: stop the dev server first.
- **Secrets live in:** Vercel project environment variables (production,
  preview, development) and the untracked `.env.local`. Nowhere else.
- **Stack pillars to sweep:** Next.js (nextjs.org/blog + GitHub advisories),
  React, nodemailer, `@next/mdx`, Vercel platform notes.
- **Server surface:** one route, `POST /api/contact` (SMTP via nodemailer).
  Changes to it get an independent review.
- **Push transport:** HTTPS. Agents stop and ask on any authentication failure.
- **Known parked items:** nodemailer 10.x major (needs a verified real send);
  Next.js 16 major. See the latest review for current status.
