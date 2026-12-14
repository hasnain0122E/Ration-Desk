# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

Tasks 1 to 4 write tests that are meant to fail. `npm test` turns green again at task 9.

- [ ] 1 (R1, R2): Write tests R1-a to R1-e and R2-a to R2-j | Files: tests/01-families.test.ts | Done when: the 15 new tests run and fail
- [ ] 2 (R3, R4, R5, R6): Write tests R3-a to R3-f, R4-a to R4-d, R5-a to R5-g and R6-a to R6-d | Files: tests/01-families.test.ts | Done when: the 21 new tests run and fail
- [ ] 3 (R7, R10): Write tests R7-a to R7-e and R10-a to R10-d | Files: tests/01-families.test.ts | Done when: the 9 new tests run and fail
- [ ] 4 (R8, R9): Write tests R8-a to R8-l, R9-a, R9-b and the listFamilies test | Files: tests/01-families.test.ts | Done when: the 15 new tests run and fail
- [ ] 5 (R9): Build maskCnic | Files: lib/ration-desk.ts | Done when: R9-a passes
- [ ] 6 (R8): Build createRationDesk, saving a family, the status, getFamily and getData | Files: lib/ration-desk.ts | Done when: R8-a to R8-l and R1-a pass
- [ ] 7 (R1, R2, R3, R10): Check name, CNIC and phone, removing outer spaces | Files: lib/ration-desk.ts | Done when: all R1, R2 and R3 tests, R10-a and R10-b pass
- [ ] 8 (R4, R5, R6, R10): Check area, members and income | Files: lib/ration-desk.ts | Done when: all R4, R5, R6 and R10 tests pass
- [ ] 9 (R7, R9): Refuse a CNIC that is already registered | Files: lib/ration-desk.ts | Done when: all R7 tests and R9-b pass, and `npm test` is green except the listFamilies test
- [ ] 10 (R8, R9): Build listFamilies | Files: lib/ration-desk.ts | Done when: `npm test` and `npm run build` are green
- [ ] 11 (R1 to R6, R10): Build the form, save and load the data, and link the screen from the home page | Files: app/families/page.tsx, app/desk-storage.ts, app/page.tsx | Done when: by hand, a valid family saves, each wrong detail and an empty income box are refused, and after a refresh the same CNIC is still refused
- [ ] 12 (R8, R9): Show the family list with masked CNIC and status | Files: app/families/page.tsx | Done when: by hand, the list shows 42101-*******-1, a review family is marked, nothing can be edited, and the list stays after a refresh
- [ ] Last (R1 to R10): run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
