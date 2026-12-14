# Spec: Monthly Report

- Feature: 04 Monthly Report
- Status: Draft

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of the month nobody knows how many families the desk helped. The desk needs a report for any month that shows who was served, what was used and who was missed, and that can be downloaded and passed on.

## 2. User stories
- As a supervisor, I want to see how many families got ration in a month, in total and by area, so that I can report our work.
- As a supervisor, I want to see how much of each item was used, so that I can plan the next order.
- As a supervisor, I want to see which eligible families missed their ration, so that we can contact them.
- As a supervisor, I want to download the report, so that I can keep it and share it.

## 3. Rules
- R22: The report shows how many families got ration in the chosen month.
- R23: The report shows how many families got ration in each of the 5 areas, including areas with 0.
- R24: The report shows how much of each of the 5 items was given out in the month.
- R25: The report lists the eligible families that did not get ration in the month, in the order they were registered.
- R26: The report can be downloaded as a CSV file.

## 4. Acceptance criteria
"A report desk" means these registered families, 100 of every item in stock, and no ration given:

| Short name | Head of family | CNIC | Area | Members | Income | Status |
|---|---|---|---|---|---|---|
| Amina | Amina Bibi | 42101-1111111-1 | Korangi | 4 | 32,000 | eligible |
| Bano | Bano Khatoon | 42101-2222222-2 | Malir | 5 | 40,000 | eligible |
| Dua | Dua Fatima | 42101-3333333-3 | Korangi | 4 | 32,000 | eligible |
| Rabia | Rabia Bibi | 42101-4444444-4 | Orangi | 4 | 40,000 | review |
| Nadia | Nadia Khan | 42101-5555555-5 | Lyari | 4 | 60,000 | not eligible |

"The December report" means the report for December 2026. Items are written in the order flour, rice, sugar, oil, daal.

### R22: Families served
- R22-a: Given no ration was given, when the December report is made, then 0 families were served.
- R22-b: Given Amina got ration on 2026-12-14, when the December report is made, then 1 family was served.
- R22-c: Given Amina and Bano got ration on 2026-12-14, when the December report is made, then 2 families were served.
- R22-d: Given Amina got ration on 2026-11-30, when the December report is made, then 0 families were served.
- R22-e: Given Amina got ration on 2026-12-01, when the December report is made, then 1 family was served.
- R22-f: Given Amina got ration on 2026-12-31, when the December report is made, then 1 family was served.
- R22-g: Given Amina got ration on 2027-01-01, when the December report is made, then 0 families were served.
- R22-h: Given Amina got ration on 2026-11-14 and 2026-12-14, when the December report is made, then 1 family was served.
- R22-i: Given Amina got ration on 2026-12-14, when the report for December 2027 is made, then 0 families were served.
- R22-j: Given Rabia was refused ration on 2026-12-14, when the December report is made, then 0 families were served.
- R22-k: Given Amina got ration on 2026-12-14, when a report is asked for "2026-1" (not a full month), then 0 families were served.
- R22-l: Given Amina got ration on 2026-12-14, when the desk is closed, opened again and the December report is made, then 1 family was served.
- R22-m: Given Amina got ration on 2026-12-14, when the December report is made, then the families, stock and rations are unchanged.

### R23: By area
- R23-a: Given no ration was given, when the December report is made, then all 5 areas show 0.
- R23-b: Given Amina got ration, when the December report is made, then Korangi shows 1 and the other 4 areas show 0.
- R23-c: Given Amina, Bano and Dua got ration, when the December report is made, then Korangi shows 2, Malir 1 and the other 3 areas 0.
- R23-d: Given Amina got ration on 2026-11-30 and Bano on 2026-12-01, when the December report is made, then Korangi shows 0 and Malir 1.

### R24: Items used
- R24-a: Given no ration was given, when the December report is made, then every item used is 0.
- R24-b: Given Amina (4 members) got ration, when the December report is made, then the items used are 10, 5, 2, 2, 2.
- R24-c: Given Bano (5 members) got ration, when the December report is made, then the items used are 20, 10, 4, 4, 4.
- R24-d: Given Amina, Bano and Dua got ration, when the December report is made, then the items used are 40, 20, 8, 8, 8.
- R24-e: Given Amina got ration on 2026-11-30, Bano on 2026-12-01 and Dua on 2026-12-31, when the December report is made, then the items used are 30, 15, 6, 6, 6.
- R24-f: Given 50 kg of flour was added and no ration was given, when the December report is made, then every item used is 0.

### R25: Eligible families not served
- R25-a: Given no ration was given, when the December report is made, then the list is Amina, Bano, Dua, in that order.
- R25-b: Given Amina got ration on 2026-12-14, when the December report is made, then the list is Bano, Dua.
- R25-c: Given Amina, Bano and Dua got ration, when the December report is made, then the list is empty.
- R25-d: Given a desk with only Rabia and Nadia, when the December report is made, then the list is empty.
- R25-e: Given Amina got ration on 2026-11-30, when the December report is made, then Amina is on the list.
- R25-f: Given Amina got ration on 2026-12-01, when the December report is made, then Amina is not on the list.
- R25-g: Given Amina got ration on 2026-12-31, when the December report is made, then Amina is not on the list.
- R25-h: Given Amina got ration on 2027-01-01, when the December report is made, then Amina is on the list.
- R25-i: Given Amina, Bano and Dua got ration and a new eligible family is then registered, when the December report is made, then the list has only the new family.
- R25-j: Given a desk with no families, when the December report is made, then the list is empty.

### R26: Download
The downloaded file has these parts, in this order, with an empty line between parts: the month and the families served; the 5 areas; the 5 items with amount and unit; the families not served, with name, hidden CNIC and area.

- R26-a: Given Amina got ration, when the December report is downloaded, then it starts with "Monthly report,2026-12" and "Families served,1".
- R26-b: Given Amina got ration, when it is downloaded, then it has one line for each of the 5 areas, with "Korangi,1" and "Malir,0".
- R26-c: Given Amina got ration, when it is downloaded, then it has one line for each of the 5 items, with "Flour,10,kg" and "Oil,2,litres".
- R26-d: Given Amina got ration, when it is downloaded, then the families not served are "Bano Khatoon,42101-*******-2,Malir" and "Dua Fatima,42101-*******-3,Korangi".
- R26-e: Given a report desk, when it is downloaded, then no full CNIC is in the file.
- R26-f: Given a desk with no families, when it is downloaded, then served is 0, every area and item is 0 and no family is listed.
- R26-g: Given a head's name "Amina, Bibi", when it is downloaded, then the name stays in one column.
- R26-h: Given a head's name Amina "Ammi" Bibi (with quote marks), when it is downloaded, then the name stays in one column with its quote marks.
- R26-i: Given a head's name "=1+1", when it is downloaded, then a spreadsheet shows it as text and does not work it out.

## 5. Edge cases
- A month with no rations: every number is 0, every area and item is still shown.
- The month of a ration comes from its date, whatever order the rations were entered in.
- The desk does not record when a family was registered. So the report for a past month lists every family that is eligible today and got no ration that month, even one registered later.
- A head's name that starts with =, +, - or @ is kept as text in the downloaded file.
- Looking at or downloading a report changes nothing.
- On the screen and in the file, a CNIC is shown only like 42101-*******-1.

## 6. Not included
- Printing
- Reports for a week, a year or a range of months
- Charts
- A list of the families that were served
- Sending the report to anyone

## 7. Questions and client answers
The client was not asked. These were decided in the project.

| Question | Decision |
|---|---|
| Which month is shown first on the screen? | The current month. Any other month can be chosen. |
| How are missed families identified? | By name, hidden CNIC and area. |
| Are CNICs hidden in the downloaded file too? | Yes, because the file can be passed on. |

## 8. Change log
- v1 (2026-12-14): first version, from the client brief. Gaps filled with simple defaults.
