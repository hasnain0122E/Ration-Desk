# Plan: Monthly Report

- Spec: specs/04-Monthly-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
The report rules go in lib/ration-desk.ts, in the existing getMonthlyReport method, keeping every name, input and output. It reads the families and the recorded rations, and stores nothing new. One function is added, reportToCsv, so that the downloaded file can be tested. Tests are written first, then the code, then the screen. No new packages.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | getMonthlyReport and reportToCsv |
| AGENTS.md | changed | adds reportToCsv to section 10 (function names) |
| tests/04-monthly-report.test.ts | new | one test for each acceptance criterion |
| app/report/page.tsx | new | the report screen and download |
| app/page.tsx | changed | a link to the report screen |

app/desk-storage.ts is used as it is.

## 3. Data
Nothing new is saved. The report is worked out each time from the families and rations already saved. The report has this shape:
```
{ familiesServed: 1,
  byArea: { "Naya Nazimabad": 0, Orangi: 0, Korangi: 1, Lyari: 0, Malir: 0 },
  stockUsed: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  notServed: ["42101-2222222-2", "42101-3333333-3"] }
```
notServed holds full CNICs, as the existing contract says. They are hidden before they are shown or written to the file.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month) | month like 2026-12 | MonthlyReport | R22 to R25 |
| reportToCsv(desk, month) (new) | a desk and a month | the file as text | R26 |
| maskCnic(cnic) | full CNIC | hidden CNIC | R26 |

How getMonthlyReport works:
1. Take the rations whose year and month are exactly the asked month.
2. familiesServed is the number of different CNICs in them.
3. byArea starts with all 5 areas at 0, then adds each served family to its area.
4. stockUsed starts with all 5 items at 0, then adds the package stored with each ration.
5. notServed is every eligible family without a ration in that month, in registration order.

The file is laid out like this, with lines ending the way spreadsheets expect (CR LF):
```
Monthly report,2026-12
Families served,1

Area,Families served
Naya Nazimabad,0
...

Item,Used,Unit
Flour,10,kg
...

Name of family not served,CNIC,Area
Bano Khatoon,42101-*******-2,Malir
```
A value with a comma or a quote mark is put inside quote marks, and each quote mark inside it is doubled. A value starting with =, +, - or @ gets an apostrophe in front.

## 5. Screens
The report screen has:
- A month box, set to the current month on the device.
- The number of families served.
- A table of the 5 areas, and a table of the 5 items with units.
- The eligible families not served: name, hidden CNIC and area. If none, "No eligible family was missed."
- A "Download CSV" button. The file is named ration-report-2026-12.csv, for the chosen month.
- With no month chosen: "Choose a month.", and no download button.

Data is loaded after the page opens. The file is made in the browser and starts with a byte order mark, so that spreadsheets read names in any language correctly.

## 6. Test plan
All tests are in tests/04-monthly-report.test.ts. Each makes its own desk and passes its own dates and months.

| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a no rations means 0 served | R22-a | tests/04-monthly-report.test.ts |
| R22-b one ration means 1 served | R22-b | tests/04-monthly-report.test.ts |
| R22-c two rations mean 2 served | R22-c | tests/04-monthly-report.test.ts |
| R22-d 30 November is not counted | R22-d | tests/04-monthly-report.test.ts |
| R22-e 1 December is counted | R22-e | tests/04-monthly-report.test.ts |
| R22-f 31 December is counted | R22-f | tests/04-monthly-report.test.ts |
| R22-g 1 January is not counted | R22-g | tests/04-monthly-report.test.ts |
| R22-h two months count once in December | R22-h | tests/04-monthly-report.test.ts |
| R22-i the same month next year counts 0 | R22-i | tests/04-monthly-report.test.ts |
| R22-j a refused family is not counted | R22-j | tests/04-monthly-report.test.ts |
| R22-k a part of a month counts nothing | R22-k | tests/04-monthly-report.test.ts |
| R22-l the report is the same after reopening | R22-l | tests/04-monthly-report.test.ts |
| R22-m the report changes nothing | R22-m | tests/04-monthly-report.test.ts |
| R23-a all 5 areas show 0 | R23-a | tests/04-monthly-report.test.ts |
| R23-b one family shows in Korangi | R23-b | tests/04-monthly-report.test.ts |
| R23-c three families are split by area | R23-c | tests/04-monthly-report.test.ts |
| R23-d only the December area is counted | R23-d | tests/04-monthly-report.test.ts |
| R24-a nothing used shows 0 | R24-a | tests/04-monthly-report.test.ts |
| R24-b a small package is counted | R24-b | tests/04-monthly-report.test.ts |
| R24-c a large package is counted | R24-c | tests/04-monthly-report.test.ts |
| R24-d three packages are added up | R24-d | tests/04-monthly-report.test.ts |
| R24-e only December rations are added up | R24-e | tests/04-monthly-report.test.ts |
| R24-f added stock is not counted as used | R24-f | tests/04-monthly-report.test.ts |
| R25-a all eligible families are listed in order | R25-a | tests/04-monthly-report.test.ts |
| R25-b a served family is left out | R25-b | tests/04-monthly-report.test.ts |
| R25-c all served gives an empty list | R25-c | tests/04-monthly-report.test.ts |
| R25-d review and not eligible are never listed | R25-d | tests/04-monthly-report.test.ts |
| R25-e served on 30 November is still listed | R25-e | tests/04-monthly-report.test.ts |
| R25-f served on 1 December is left out | R25-f | tests/04-monthly-report.test.ts |
| R25-g served on 31 December is left out | R25-g | tests/04-monthly-report.test.ts |
| R25-h served on 1 January is still listed | R25-h | tests/04-monthly-report.test.ts |
| R25-i a newly registered family is listed | R25-i | tests/04-monthly-report.test.ts |
| R25-j no families gives an empty list | R25-j | tests/04-monthly-report.test.ts |
| R26-a the file starts with month and served | R26-a | tests/04-monthly-report.test.ts |
| R26-b the file has all 5 areas | R26-b | tests/04-monthly-report.test.ts |
| R26-c the file has all 5 items with units | R26-c | tests/04-monthly-report.test.ts |
| R26-d the file lists missed families | R26-d | tests/04-monthly-report.test.ts |
| R26-e the file has no full CNIC | R26-e | tests/04-monthly-report.test.ts |
| R26-f an empty desk gives a file of zeros | R26-f | tests/04-monthly-report.test.ts |
| R26-g a comma stays in one column | R26-g | tests/04-monthly-report.test.ts |
| R26-h quote marks are kept | R26-h | tests/04-monthly-report.test.ts |
| R26-i a formula is kept as text | R26-i | tests/04-monthly-report.test.ts |

What the screen shows, the file name and the download itself are checked by hand, because the test tools cannot open a page.

## 7. Risks
- A full CNIC could reach the screen or the file, since notServed holds full CNICs. R26-e checks the file; check the screen by hand.
- A name could be run as a formula by a spreadsheet. R26-i checks this.
- A wrong month at midnight on the 1st. The screen takes the month from the device's own calendar, not from world time.
- Item units are also written on the stock and distribution screens. A change to a unit must be made in each place.
- A past month lists families registered later, because no registration date is saved.
- The lead's tests do not know about reportToCsv. No existing name changes, so they are not affected.
