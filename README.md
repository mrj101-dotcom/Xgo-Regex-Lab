# Xgo Regex Lab v1000.0

Test regular expressions locally in your browser — highlight matches, inspect
capture groups, and read your pattern back in plain English.

**Subscription: A$20/month.** This is a local preview build; nothing is published
or sold from this folder until moelzy approves it.

## What it does

- Type a pattern, toggle flags (`g i m s u y`), and paste test text — results
  update as you type.
- Matches are highlighted in place, and listed with their index, length,
  numbered capture groups (`$1`, `$2`…) and named groups.
- A plain-English explainer walks the pattern token by token (`\d`, `+`,
  `[...]`, `(?:…)`, lookaheads, quantifiers like `{2,4}`, and more).
- Preset examples: email address, Australian phone number, Australian date
  (DD/MM/YYYY), URL, and Australian postcode — each with sample text.
- Replace preview with `$1` / `$&` support, plus copy buttons for the pattern,
  the results, the replaced text, and ready-to-paste JavaScript and Python
  code snippets.
- Friendly error handling for invalid patterns, with the browser's own error
  message shown.
- Safety guards: patterns are capped at 500 characters, test text is searched
  up to 20,000 characters, at most 500 matches are listed, and common
  catastrophic-backtracking shapes (for example `(a+)+`) trigger a warning.

## Run it

Open `index.html` in any modern browser. No build step, no server, no
dependencies. It works fully offline once loaded.

## Honest limits

- **Local only.** Your pattern and text never leave the page. No network
  requests, no uploads, no tracking, no account.
- **JavaScript regex flavour.** Patterns run in the browser's RegExp engine.
  Python, PCRE and .NET differ in places, so re-test a pattern where it will
  really run. The Python snippet maps the common flags and notes the rest.
- **Catastrophic patterns.** Nested quantifiers can make a regex engine take
  an extremely long time on near-miss text (ReDoS). This lab warns about
  common risky shapes and caps input size, but a browser cannot interrupt a
  single regex run once it starts — if a pattern hangs, close the tab. Never
  run untrusted patterns against untrusted text in production without a
  timeout in a separate process.
- **Presets are starting points.** They catch common shapes; they do not prove
  an email, phone number, date or postcode is real or deliverable. The date
  preset checks shape, not calendar validity (31/02 matches the shape).
- **The explainer is a reading aid.** Common tokens are explained; unusual
  constructs get a generic description. The highlighted matches are the
  ground truth.

## Tests

```sh
node test.js
```

Runs 80+ checks against the real logic extracted from `index.html` (presets,
matching, groups, highlighting, escaping, explainer, risk warnings, guards,
snippets, replace) plus file and copy checks. Exits non-zero on any failure.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The whole app — one self-contained file |
| `icon.webp` | Realistic app icon (AI-generated illustration), also embedded in `index.html` |
| `test.js` | Node test suite (no dependencies) |
| `README.md` | This file |
| `LICENSE` | All Rights Reserved — Joel Garland / Xgo |
| `CODEOWNERS` | Review ownership |
| `CONTRIBUTING.md` | Ask-first, PR-only contribution rules |
| `BRANCH-PROTECTION.md` | Branch protection settings to apply |
| `CODE_OF_CONDUCT.md` | Community expectations |

Also included in this package: `.editorconfig` · `.gitattributes` · `.github` · `.gitignore` · `404.html` · `CHANGELOG.md` · `PRIVACY.md` · `SECURITY.md` · `SUPPORT.md` — support, privacy, security, licence and GitHub permission files where shown. Ask first / pull request only / only moelzy merges; never send passwords, card details or codes.

## Licence

© Joel Garland / Xgo — All Rights Reserved. See `LICENSE`. Please ask first
before copying, modifying or redistributing any part of this project.

## Icon and picture guide

- Realistic icon: `icon.webp` (AI-generated illustration), embedded in
  `index.html` as the favicon and a large transparent 3D watermark behind
  the header writing — no external image requests.
- A labelled "How it works — picture guide" diagram in the app shows the
  4 main steps with numbered boxes and arrows.
- SpaceX-Watch style pass: spacey nebula 3D rail buttons and a smaller,
  clearer font (15.5px / 15px on small screens), with reduced-motion support.

## 👑 Subscribe — A$20/month (Stripe or PayPal, subscription only)

- **Subscribe with Stripe — A$20/month:** live now — [subscribe safely on Stripe](https://buy.stripe.com/7sY14nbvdgUp8IebJM33W00) (pay only on Stripe checkout).
- **Subscribe with PayPal — A$20/month:** checkout being set up by the owner (not live yet, no payment taken here).
- Subscription only — no one-off purchase. Software package + app included; cancel any time with Stripe (or PayPal once live).
- Pay only on Stripe or PayPal checkout — never by bank transfer, gift card or code. No card details are entered in this app.
- PayPal subscription checkout is still being set up by the owner; the Stripe link above is the live checkout. Owner bank/tax setup stays inside Stripe/PayPal only — never in chat or this repo.



## Permission and merging

Ask first before using, copying or changing this package. Changes are pull-request only, need moelzy's approval, and only moelzy merges. All Rights Reserved — see LICENSE. This is an original Xgo demo/starter package with honest limits; it does not claim live services, real money handling or results it cannot prove. Buy/support via the Stripe link in the app where shown.

## Add to your phone Home Screen

Open this package's `index.html` in your phone browser, then use **Add to Home Screen** (iPhone Safari: Share button; Android Chrome: browser menu) to keep an Xgo shortcut with the rest of your apps. This is a browser shortcut, not an App Store or Google Play install: it opens the same page, needs the file or hosted page to stay where it is, and does not change the honest demo/starter limits above. It never asks for your password, card details or one-time codes.


## Support

See `SUPPORT.md` for how to get help, the honest demo/starter limits, and the permission-only contribution rules (ask first, pull request only, only moelzy merges).

See `PRIVACY.md` for what stays on your device, the external checkout/link rules, and the honest demo/starter limits (ask first, pull request only, only moelzy merges).


## Package picture

Xgo Regex Lab uses the Xgo realistic professional v4 picture (deep navy/gold, adult presentation, no cartoon/kid look), embedded as the hero/guide picture in `index.html`. Image: AI-generated realistic picture — not a photograph. Honest limits: Demo / starter limits apply — see package page.
