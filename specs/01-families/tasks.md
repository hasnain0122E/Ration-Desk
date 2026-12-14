# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

Tasks 1 to 4 write tests that are meant to fail. `npm test` turns green again at task 9.

- [x] 1 (R1, R2): Write tests R1-a to R1-e and R2-a to R2-j | Files: tests/01-families.test.ts | Done when: the 15 new tests run and fail
- [x] 2 (R3, R4, R5, R6): Write tests R3-a to R3-f, R4-a to R4-d, R5-a to R5-g and R6-a to R6-d | Files: tests/01-families.test.ts | Done when: the 21 new tests run and fail
- [x] 3 (R7, R10): Write tests R7-a to R7-e and R10-a to R10-d | Files: tests/01-families.test.ts | Done when: the 9 new tests run and fail
- [x] 4 (R8, R9): Write tests R8-a to R8-l, R9-a and R9-b | Files: tests/01-families.test.ts | Done when: the 14 new tests run and fail
- [x] 5 (R9): Build maskCnic | Files: lib/ration-desk.ts | Done when: R9-a passes
- [x] 6 (R8): Build createRationDesk, saving a family, the status, getFamily and getData | Files: lib/ration-desk.ts | Done when: R8-a to R8-l and R1-a pass
- [x] 7 (R1, R2, R3, R10): Check name, CNIC and phone, removing outer spaces | Files: lib/ration-desk.ts | Done when: all R1, R2 and R3 tests, R10-a and R10-b pass
- [x] 8 (R4, R5, R6, R10): Check area, members and income | Files: lib/ration-desk.ts | Done when: all R4, R5, R6 and R10 tests pass
- [x] 9 (R7, R9): Refuse a CNIC that is already registered | Files: lib/ration-desk.ts | Done when: all R7 tests and R9-b pass, and `npm test` and `npm run build` are green
- [x] 10 (R1 to R6, R8 to R10): Build the form, save and load the data, and link the screen from the home page | Files: app/families/page.tsx, app/desk-storage.ts, app/page.tsx | Done when: by hand, a valid family saves and shows 42101-*******-1 with its status, a review family is marked, each wrong detail and an empty income box are refused, and after a refresh the same CNIC is still refused
- [x] Last (R1 to R10): run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
