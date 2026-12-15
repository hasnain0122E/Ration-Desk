# Tasks: Screens and look (UI)

- Plan: specs/05-ui/plan.md

> Each task takes 30 minutes or less. Tick [x] only when the check passes.

- [x] 1 (U1, U2, U7, U8): Stylesheet, layout and navigation | Files: app/globals.css, app/layout.tsx, app/components/nav.tsx, app/components/icons.tsx | Done when: build is green and every screen shows the navigation with the current one marked
- [x] 2 (U4): Plate component | Files: app/components/plate.tsx | Done when: a slip and a hidden CNIC show in the plate style
- [x] 3 (U9): Home page | Files: app/page.tsx | Done when: four tasks and three summary figures show
- [x] 4 (U2, U3, U10): Register a family screen | Files: app/families/page.tsx | Done when: a valid and a wrong family give a success and a refusal message with the same words as before
- [x] 5 (U3, U4, U10): Give ration screen | Files: app/distribution/page.tsx | Done when: a ration shows a success with plate and package, and a refusal shows its reason
- [x] 6 (U5, U6): Stock screen | Files: app/stock/page.tsx | Done when: 5 items with bars, low items marked in words, loading placeholder before data
- [x] 7 (U6, U8): Monthly report screen | Files: app/report/page.tsx | Done when: tables, missed list and download look the same as the other screens
- [x] 8 (U1 to U10): Check by hand and with screenshots at 1366 px and 390 px, keyboard only, no sideways scroll | Done when: every U criterion is true
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
