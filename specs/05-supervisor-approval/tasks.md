# Tasks: Supervisor Approval

- Plan: specs/05-supervisor-approval/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

Tasks 2 to 4 write tests that are meant to fail. `npm test` turns green again at task 8. `npm run build` may fail from task 2 until task 5, because the new methods do not exist yet.

- [x] 1 (R8-l): Update Feature 1's spec: R8-l, "not included" and change log v3 | Files: specs/01-families/spec.md | Done when: the spec says only approving or declining can change a review status
- [x] 2 (R27): Write tests R27-a to R27-k | Files: tests/05-supervisor-approval.test.ts | Done when: the 11 new tests run and fail
- [x] 3 (R28, R29): Write tests R28-a to R28-k and R29-a to R29-i | Files: tests/05-supervisor-approval.test.ts | Done when: the 20 new tests run and fail
- [x] 4 (R30, R31): Write tests R30-a to R30-n and R31-a to R31-g | Files: tests/05-supervisor-approval.test.ts | Done when: the 21 new tests run and fail
- [x] 5 (R27): Add getReviewFamilies to the desk | Files: lib/ration-desk.ts | Done when: all R27 tests pass and all earlier features' tests still pass
- [x] 6 (R28, R30): Add approveFamily with the shared check | Files: lib/ration-desk.ts | Done when: all R28 tests and the approve tests of R30 pass
- [x] 7 (R29, R30): Add declineFamily | Files: lib/ration-desk.ts | Done when: all R29 and R30 tests pass
- [x] 8 (R31): Check that decisions are kept, and add the three names to AGENTS.md section 10 | Files: lib/ration-desk.ts, AGENTS.md | Done when: all R31 tests pass, and `npm test` and `npm run build` are green
- [x] 9 (R27 to R31): Build the Supervisor Approval screen and link it from the menu and the home page | Files: app/approvals/page.tsx, app/components/nav.tsx, app/page.tsx | Done when: by hand, review families are listed with hidden CNICs, Approve and Decline work and stay after refresh, an approved family gets ration, a declined one is refused, and an empty list shows its message
- [x] Last (R27 to R31): run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
