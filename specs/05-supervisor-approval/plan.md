# Plan: Supervisor Approval

- Spec: specs/05-supervisor-approval/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
The rules go in lib/ration-desk.ts as three new desk methods that keep every existing name, input and output. A review family is changed by one small shared function, so approve and decline use the same check (R30). Nothing new is stored: the status is already saved with each family, so decisions are kept by the existing getData and saved data (R31). Tests are written first and seen to fail, then the code, then the screen. No new packages.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| specs/01-families/spec.md | changed | R8-l and "not included" updated, change log v3 |
| lib/ration-desk.ts | changed | getReviewFamilies, approveFamily, declineFamily |
| AGENTS.md | changed | adds the three names to section 10 |
| tests/05-supervisor-approval.test.ts | new | one test for each acceptance criterion |
| app/approvals/page.tsx | new | the Supervisor Approval screen |
| app/components/nav.tsx | changed | a link to the screen |
| app/page.tsx | changed | a link to the screen on the home page |

app/desk-storage.ts is used as it is. The old tests are not changed.

## 3. Data
Nothing new is saved. A family keeps its shape and only its status changes:
```
before: { name: "Rabia Bibi", cnic: "42101-4444444-4", ..., status: "review" }
after approve: same family, status: "eligible"
after decline: same family, status: "not_eligible"
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getReviewFamilies() (new) | nothing | copies of the families with status review, in registration order | R27 |
| approveFamily(cnic) (new) | CNIC | { ok: true } or { ok: false, error } | R28, R30 |
| declineFamily(cnic) (new) | CNIC | { ok: true } or { ok: false, error } | R29, R30 |
| maskCnic(cnic) | full CNIC | hidden CNIC | R27 (screen) |

How a decision works (one shared function):
1. Find the family by the trimmed CNIC. If none: refuse with "This CNIC is not registered."
2. If its status is not review: refuse with a message that only a family in review can be approved (or declined). The message has no CNIC.
3. Otherwise set the status to eligible (approve) or not_eligible (decline).
Refusals happen before any change, so nothing is changed or saved.

Distribution (R28, R29) and the report need no change: distribute already refuses review and not_eligible and accepts eligible, and getMonthlyReport already lists eligible families.

## 5. Screens
A new screen, "Supervisor Approval", at /approvals, in the side menu and as a card on the home page. It reads the saved desk and shows a table of review families: head of family, hidden CNIC (as the plate), area, members, monthly income, and an Approve and a Decline button on each row. A decision is made on the desk read fresh from saved data, saved at once, and the list shows again; a green message names the family and the decision, a red message shows a refusal. With no family in review it says "No family is waiting for a decision." Buttons have the family's name for screen readers.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R27-a to R27-k (11 tests) | R27-a to R27-k | tests/05-supervisor-approval.test.ts |
| R28-a to R28-k (11 tests) | R28-a to R28-k | tests/05-supervisor-approval.test.ts |
| R29-a to R29-i (9 tests) | R29-a to R29-i | tests/05-supervisor-approval.test.ts |
| R30-a to R30-n (14 tests) | R30-a to R30-n | tests/05-supervisor-approval.test.ts |
| R31-a to R31-g (7 tests) | R31-a to R31-g | tests/05-supervisor-approval.test.ts |

R27-k and the screen part of R27 are checked by hand; its test checks maskCnic on a listed CNIC. R30-k holds two checks, and so is two assertions in one test.

## 7. Risks
- The status value is "not_eligible" in code and "not eligible" in the text. Tests use the code value.
- A decision made in one browser tab while another is open: the page always reads saved data right before it decides, so the second decision is refused.
- Old saved data has no new fields, so it opens as before. Test R31-f covers this.
- Wording of the old R16 refusal says "a supervisor must check". Unchanged, still true for families in review.
