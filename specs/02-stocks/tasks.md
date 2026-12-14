# Tasks: Stock

- Plan: specs/02-stocks/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

Tasks 1 to 3 write tests that are meant to fail. `npm test` turns green again at task 7. `npm run build` may fail from task 2 until task 6, because packageFor does not exist yet.

- [x] 1 (R11, R12): Write tests R11-a to R11-d and R12-a to R12-j | Files: tests/02-stocks.test.ts | Done when: the 14 new tests run and fail
- [x] 2 (R13, R15): Write tests R13-a to R13-f and R15-a to R15-d | Files: tests/02-stocks.test.ts | Done when: the 10 new tests run and fail
- [x] 3 (R14): Write tests R14-a to R14-q | Files: tests/02-stocks.test.ts | Done when: the 17 new tests run and fail
- [x] 4 (R11): Add stock to the desk data, read old data as 0, and build getStock | Files: lib/ration-desk.ts | Done when: R11-a and R11-b pass and all Feature 1 tests still pass
- [x] 5 (R12, R15): Build addStock | Files: lib/ration-desk.ts | Done when: R11-c, R11-d, all R12 and all R15 tests pass
- [x] 6 (R13): Build packageFor and add its name to AGENTS.md section 10 | Files: lib/ration-desk.ts, AGENTS.md | Done when: all R13 tests pass
- [x] 7 (R14): Build getLowStockItems | Files: lib/ration-desk.ts | Done when: all R14 tests pass, and `npm test` and `npm run build` are green
- [x] 8 (R11, R12, R14, R15): Build the stock screen and link it from the home page | Files: app/stock/page.tsx, app/page.tsx | Done when: by hand, all 5 items show with units, adding stock updates the table, low items are marked, an empty box, 0, -1 and 2.5 are refused, and after a refresh the stock and families are still there
- [x] Last (R11 to R15): run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
