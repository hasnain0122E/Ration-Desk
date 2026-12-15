# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
Ration Desk is a web app for a welfare desk in Karachi that gives free monthly ration to families.
Volunteers register families and hand out ration; a supervisor checks difficult cases.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- app/: screens, page code, and saving and loading data.
- lib/: business rules only.
- tests/: one test file per feature, like tests/01-families.test.ts.
- specs/: one folder per feature with spec.md, plan.md and tasks.md.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Before coding, read the feature's spec.md, plan.md and tasks.md. If one is missing, write it first.
- Do one task from tasks.md, run its check, then stop and wait.
- If the brief or spec is unclear or silent, ask. Do not guess.
- If a rule changes, update the spec before the code.
- Build only what the spec asks for.

## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- Write each business rule once, in lib/. Screens call it and never repeat it.
- Use small functions and clear names. Avoid `any`.
- Follow the style of the code already there.
- Do not refactor or reformat code outside the current task.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->
- Write the test before the code and see it fail.
- Every acceptance criterion has a test, named with its rule number.
- Test the limits: just below, at and just above.
- Each test makes its own data and does not depend on today's date or on other tests.
- Never delete, skip or weaken a test to make it pass.

## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- One branch per feature, like feature/01-families. Never push straight to main.
- Make one small commit per task, like "01 Families: check phone format (R3)".
- Commit, push or merge only when I ask.
- Open a pull request using the template and fill it honestly.

## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Use made-up names, CNICs and phone numbers only.
- Do not print full CNICs or phone numbers in logs or screenshots.
- Never commit secrets or .env files.
- Ask before installing a package or deleting a file.
- Do not change .github/workflows/tests.yml.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- Its check in tasks.md passes and the task is ticked.
- `npm test` and `npm run build` both pass.
- Screen changes are checked by hand in the browser.
- spec.md and plan.md still match the code.
- You have told me what changed and anything not done or not checked.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- Added by Feature 2: `packageFor(members)` gives the package for a family size.
- Added by Feature 4: `reportToCsv(desk, month)` gives the monthly report as the text of a CSV file.
- Added by Feature 5: `getReviewFamilies()` lists the families in review; `approveFamily(cnic)` makes a review family eligible; `declineFamily(cnic)` makes it not eligible. Both return `{ ok: true }` or `{ ok: false, error }`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
