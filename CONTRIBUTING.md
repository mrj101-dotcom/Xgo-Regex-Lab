# Contributing to Xgo Regex Lab

Thanks for your interest. This is a proprietary Xgo project
(© Joel Garland / Xgo — All Rights Reserved), so the rules are simple and
strict:

## Ask first

- **Nobody codes on this project without asking first.** Open an issue (or
  contact moelzy directly) describing what you want to change and why, and
  wait for approval before writing code.
- Approval to discuss an idea is not approval to publish, copy, or
  redistribute the project. See `LICENSE`.

## Pull requests only

- All changes land by **pull request only**. No direct pushes to the main
  branch, no force-pushes, no merging your own pull request.
- Every pull request needs **at least one approval from moelzy**.
- **moelzy merges** every pull request himself, when he is ready.
- Keep each pull request small and single-purpose, with a clear description
  of what changed and how it was tested.

## Before you open a pull request

1. Run the test suite and make sure it passes:

   ```sh
   node test.js
   ```

2. Add or update tests in `test.js` for any behaviour you change.
3. Open `index.html` on a phone-width screen and confirm everything stays in
   line, the left icon rail scrolls, and every button still works.
4. Keep the app honest: local/offline only, no network calls, no claims the
   tool cannot back up, and keep the size guards and catastrophic-pattern
   warnings intact.

## What will be declined

- Changes that add tracking, uploads, accounts, or network requests.
- Removing or weakening the input-size guards or ReDoS warnings.
- Copying code or assets from other projects without a licence that clearly
  permits it and moelzy's written approval.
- Branding, pricing, or licence changes without moelzy's approval.
