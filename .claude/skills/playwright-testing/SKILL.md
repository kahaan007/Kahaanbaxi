---
name: playwright-testing
description: How to write and run Playwright end-to-end and accessibility tests for kahaanbaxi.com. Use when adding tests, debugging a failing CI test run, or verifying a change in a real browser.
---

# Playwright testing for kahaanbaxi.com

## Running
```sh
npm run build
npx playwright install chromium   # first time only
npm run test:e2e                  # starts `next start` itself
BASE_URL=https://deploy-preview-N--kahaanbaxi.netlify.app npm run test:e2e   # against a preview
```

## Writing tests
- One spec per feature in `tests/e2e/`. Use role and label locators (`getByRole`, `getByLabel`).
- Next.js adds an empty `role="alert"` route announcer to every page. Match alerts by text:
  `page.getByRole("alert").filter({ hasText: "..." })`.
- Stub third-party endpoints with `page.route` and assert the request body (see `signup.spec.ts`).
- Accessibility: `new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"])`, with
  `page.emulateMedia({ reducedMotion: "reduce" })` so animations do not hide content.
- Tests run in two projects, `desktop` and `mobile`. Avoid assumptions about viewport width.

## When CI fails
1. Read the failing assertion in the job log; download the `playwright-report` artifact if needed.
2. Reproduce locally with the same command.
3. Fix the cause. Never skip, quarantine or loosen a test to get green.
