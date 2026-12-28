# Branch Protection — Xgo Regex Lab

Apply these settings to the default branch (`main`) when this project is
published to GitHub. They exist so that **moelzy approves and merges every
change himself** — nobody else can land code, and nothing lands unreviewed.

## Settings to enable

- **Require a pull request before merging**
  - Required approvals: **1** (from moelzy, the code owner in `CODEOWNERS`)
  - Dismiss stale pull request approvals when new commits are pushed
  - Require review from Code Owners
  - Require approval of the most recent reviewable push
- **Require status checks to pass before merging**
  - `node test.js` must pass (add as a CI check when the repo is created)
  - Require branches to be up to date before merging
- **Require conversation resolution before merging**
- **Require signed commits** (recommended)
- **Require linear history** (recommended)
- **Do not allow bypassing the above settings** — including for
  administrators, except moelzy himself in an emergency
- **Restrict who can push to matching branches**: nobody pushes directly;
  changes arrive by pull request only
- **Block force pushes**
- **Block deletions** of the protected branch

## Rules that go with these settings

- Ask first before coding — see `CONTRIBUTING.md`.
- Pull request only, at least one approval from moelzy, and moelzy merges.
- If a setting above cannot be enabled on the current GitHub plan, note it
  here and follow the same rule by convention until it can be enforced.

## Status

Local preview only — not yet published. Apply this checklist at publish time,
with moelzy's approval, and record the date here once done.
