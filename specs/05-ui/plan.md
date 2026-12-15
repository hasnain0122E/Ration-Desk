# Plan: Screens and look (UI)

- Spec: specs/05-ui/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
One stylesheet (app/globals.css) holds the colours, type scale, spacing and component classes. One layout (app/layout.tsx) holds the navigation. Each page keeps its logic and only changes its markup and class names. No new packages and no web fonts: the system font is used. Nothing in lib/ changes.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| app/globals.css | changed | tokens, layout, buttons, forms, messages, tables, plates, stock bar, loading, responsive rules |
| app/layout.tsx | changed | page frame with the navigation |
| app/components/nav.tsx | new | the navigation, marks the current screen |
| app/components/icons.tsx | new | the drawn icons, one stroke style |
| app/components/plate.tsx | new | the slip and hidden CNIC plate |
| app/components/page-head.tsx | new | the page heading with its one line |
| app/page.tsx | changed | home: four tasks and this month's summary |
| app/families/page.tsx | changed | register form and result |
| app/stock/page.tsx | changed | stock table with bars, and add form |
| app/distribution/page.tsx | changed | give ration, success and refusal |
| app/report/page.tsx | changed | report tables and download |

## 3. Data
Nothing new is saved.

## 4. Functions
Only existing functions are called (getMonthlyReport, getLowStockItems, getStock, getFamily, packageFor, maskCnic). No new rule.

## 5. Screens
- Frame: a dark teal navigation rail on the left on a wide window, a top bar on a narrow one. The page sits on a light cool ground.
- Look: colour does jobs only: teal for actions, red for refusals, ochre for warnings, green for success. Plates for slips and CNICs. Stock bars made of segments like a container stack.
- Each page has a heading and one line saying what it is for.

## 6. Test plan
No new automated tests: no rule changes. The 195 existing tests must pass. The acceptance criteria are checked by hand and with screenshots at 1366 px and 390 px wide.

## 7. Risks
- Class names could drift between screens. One stylesheet and shared components limit this.
- Colour contrast. Text colours are checked against 4.5 to 1.
- A page could scroll sideways on a phone. Checked at 360 px.
