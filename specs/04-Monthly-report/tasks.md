# Tasks: Monthly Report

- Plan: specs/04-Monthly-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

Tasks 1 to 4 write tests that are meant to fail. `npm test` turns green again at task 8. `npm run build` may fail from task 4 until task 8, because reportToCsv does not exist yet.

- [x] 1 (R22): Write tests R22-a to R22-m | Files: tests/04-monthly-report.test.ts | Done when: the 13 new tests run and fail
- [x] 2 (R23, R24): Write tests R23-a to R23-d and R24-a to R24-f | Files: tests/04-monthly-report.test.ts | Done when: the 10 new tests run and fail
- [x] 3 (R25): Write tests R25-a to R25-j | Files: tests/04-monthly-report.test.ts | Done when: the 10 new tests run and fail
- [x] 4 (R26): Write tests R26-a to R26-i | Files: tests/04-monthly-report.test.ts | Done when: the 9 new tests run and fail
- [x] 5 (R22, R23): In getMonthlyReport, count the families served and the areas | Files: lib/ration-desk.ts | Done when: all R22 and R23 tests pass and all earlier features' tests still pass
- [x] 6 (R24): Add up the items used | Files: lib/ration-desk.ts | Done when: all R24 tests pass
- [x] 7 (R25): List the eligible families not served | Files: lib/ration-desk.ts | Done when: all R25 tests pass
- [x] 8 (R26): Build reportToCsv and add its name to AGENTS.md section 10 | Files: lib/ration-desk.ts, AGENTS.md | Done when: all R26 tests pass, and `npm test` and `npm run build` are green
- [x] 9 (R22 to R26): Build the report screen with the download, and link it from the home page | Files: app/report/page.tsx, app/page.tsx | Done when: by hand, the current month shows, another month can be chosen, the numbers match the rations given, CNICs are hidden, and the downloaded file opens in a spreadsheet with the same numbers
- [x] Last (R22 to R26): run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
