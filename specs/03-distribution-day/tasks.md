# Tasks: Distribution Day

- Plan: specs/03-distribution-day/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

Tasks 1 to 4 write tests that are meant to fail. `npm test` turns green again at task 8.

- [x] 1 (R16, R17): Write tests R16-a to R16-f and R17-a to R17-e | Files: tests/03-distribution-day.test.ts | Done when: the 11 new tests run and fail
- [x] 2 (R18): Write tests R18-a to R18-m | Files: tests/03-distribution-day.test.ts | Done when: the 13 new tests run and fail
- [x] 3 (R19): Write tests R19-a to R19-o | Files: tests/03-distribution-day.test.ts | Done when: the 15 new tests run and fail
- [x] 4 (R20, R21): Write tests R20-a to R20-e and R21-a to R21-g | Files: tests/03-distribution-day.test.ts | Done when: the 12 new tests run and fail
- [x] 5 (R16, R17): In distribute, refuse an unregistered CNIC and a family that is not eligible | Files: lib/ration-desk.ts | Done when: R16-c to R16-f and R17-a, R17-b, R17-d, R17-e pass
- [x] 6 (R19, R20, R21): Give the package, take it from stock, record the ration and number the slip | Files: lib/ration-desk.ts | Done when: R16-a, R16-b, R17-c, R19-a to R19-f, R19-m, all R20 and all R21 tests pass, and all Feature 1 and 2 tests still pass
- [x] 7 (R19): Refuse when any item is short and name the items | Files: lib/ration-desk.ts | Done when: all R19 tests pass
- [x] 8 (R18): Refuse a bad date and a second ration in one month | Files: lib/ration-desk.ts | Done when: all R18 tests pass, and `npm test` and `npm run build` are green
- [x] 9 (R16 to R21): Build the distribution screen and link it from the home page | Files: app/distribution/page.tsx, app/page.tsx | Done when: by hand, an eligible family gets a slip and the stock screen shows less, a second try and an unknown, review or not eligible CNIC are refused, the CNIC is masked, and after a refresh the family is still refused
- [x] Last (R16 to R21): run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
