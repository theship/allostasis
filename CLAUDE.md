# allostasis: standing rules for agents

Read [docs/SECOPS.md](docs/SECOPS.md) before doing security-relevant work.
These rules apply to every session and every subagent, on every task.

## Security: tell the owner, every time

- If you see anything security-relevant (a secret in a file or in history, a
  vulnerable dependency, an unsafe endpoint, an over-broad permission), tell
  the owner explicitly in the same turn, by name and location, even when it is
  unrelated to your task. Putting it in a brief or a report for another agent
  does not count.
- Never call something "safe" beyond what you actually checked. Say what you
  checked and what you did not.
- If you or an earlier agent told the owner something about security that was
  wrong or incomplete, correct it plainly and attach a concrete follow-up
  action. A correction without a next step is not finished.
- When asked what you did, list every outward-facing or hard-to-reverse action.

## Credentials

- This repo is public. Secrets never go in tracked files, including docs,
  examples and scripts.
- Pushes use HTTPS. If authentication fails, stop and ask. Do not switch to
  SSH, read tokens from disk, or borrow another tool's login, unless the owner
  chooses that at the time.
- If the owner refused a command once, do not run it later without a new yes.
- Do not print secret values; compare programmatically and print booleans.
- Do not POST to live endpoints, send mail, or call third-party APIs with the
  owner's login unless asked. Before running anything that can send mail or
  change external state, including the local dev server and tests, check which
  credentials it will use. Never test a credential.
- If a fix needs a secret written to a scratch file, tell the owner first,
  delete it when done, and confirm the deletion.
- Details of a leak or an unfixed weakness are published after the fix.

## Authorisation

- `main` deploys production. Every push, merge, force-push, history rewrite,
  deploy and deletion needs the owner's explicit go at the time, with each
  step itemised.
- "Fixed", "removed" and "closed" are only for end states you have verified.
- Never advise discarding the owner's uncommitted work without reading it.
- Do not edit permission settings unless asked. Do not do another project's
  work from this folder.
- Before launching subagents, present the plan (tasks, models, isolation,
  output location) and wait for a go.
- Review agents stay inside this project and `~/.claude/projects/<this project>/`.
- Commit messages go in via a file (`git commit -F`), never a double-quoted
  shell string. Do not kill processes you did not start.

## Working here

- All site copy lives in `src/content/copy.ts`. Content strings stay on one
  line; do not wrap them.
- `npm run build` overwrites `.next`: stop the dev server before building.
- Run tests with `PW_TEST_HTML_REPORT_OPEN=never npx playwright test --reporter=line`.
- Never `npm audit fix --force`. No unpinned `npx`. Do not adopt a package
  version published the same day.
