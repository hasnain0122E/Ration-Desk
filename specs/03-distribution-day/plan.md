# Plan: Distribution Day

- Spec: specs/03-distribution-day/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
All distribution rules go in lib/ration-desk.ts, in the existing distribute method, keeping every name, input and output. It uses packageFor for the package. Each ration is recorded in the desk data, which gives both the once-a-month check and the next slip number. Tests are written first, then the code, then the screen, which only calls the rules. No new packages.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | distribute; records of rations in the saved data |
| tests/03-distribution-day.test.ts | new | one test for each acceptance criterion |
| app/distribution/page.tsx | new | the distribution screen |
| app/page.tsx | changed | a link to the distribution screen |

app/desk-storage.ts is used as it is. getMonthlyReport stays "Not built yet".

## 3. Data
The saved data gets a list of rations in the order they were given. Data saved before this feature has no list, so it is read as empty. The package is stored with each ration, so the monthly report can add up what was used.
```
{ families: [ ... ],
  stock: { flour: 90, rice: 95, sugar: 98, oil: 98, daal: 98 },
  rations: [ { slip: "SLIP-0001", cnic: "42101-1234567-1", date: "2026-12-14",
              package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } } ] }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic, date) | CNIC (outer spaces ignored), date like 2026-12-14 | { ok: true, slip, package } or { ok: false, error } | R16 to R21 |
| createRationDesk(saved?) | saved data, with or without rations | a desk | R18, R21 |
| packageFor(members) | family size | the package | R19 |

How distribute works:
1. Refuse a date that is not a real date written year-month-day.
2. Refuse a CNIC that is not registered.
3. Refuse a family whose status is review or not eligible.
4. Refuse if the list has a ration for this CNIC with the same year and month.
5. Get the package for the family size. Refuse if any item is short, naming every short item.
6. Only now change anything: take the package from the stock and add the ration to the list. The slip number is the number of rations so far plus 1, written with at least 4 digits.

Error messages (none contains a CNIC):

| Reason | Message |
|---|---|
| Bad date | Date must be a real date like 2026-12-14. |
| Not registered | This CNIC is not registered. |
| Review | This family is in review. A supervisor must check. No ration yet. |
| Not eligible | This family is not eligible for ration. |
| Already served | This family already got ration this month. |
| Not enough stock | Not enough stock: flour, oil. |

## 5. Screens
The distribution screen has:
- A CNIC box, today's date shown as text and a "Give ration" button.
- After a ration: the slip number, the head's name, the masked CNIC, the date and the package with units. The CNIC box is emptied.
- After a refusal: the error message, and the CNIC stays so it can be corrected.

Today's date is taken from the device's own calendar, not from world time, which is still on the previous day in Karachi before 5 am. Data is loaded when the button is pressed and saved after each ration.

## 6. Test plan
All tests are in tests/03-distribution-day.test.ts. Each makes its own desk and passes its own dates. A "refused" test checks that the result is not ok, the message gives the reason, and the saved data is unchanged.

| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a 8000 per person gets ration | R16-a | tests/03-distribution-day.test.ts |
| R16-b 7999 per person gets ration | R16-b | tests/03-distribution-day.test.ts |
| R16-c 8001 per person is refused for review | R16-c | tests/03-distribution-day.test.ts |
| R16-d 12000 per person is refused for review | R16-d | tests/03-distribution-day.test.ts |
| R16-e 12001 per person is refused as not eligible | R16-e | tests/03-distribution-day.test.ts |
| R16-f review is reported before low stock | R16-f | tests/03-distribution-day.test.ts |
| R17-a an unregistered CNIC is refused | R17-a | tests/03-distribution-day.test.ts |
| R17-b one different digit is refused | R17-b | tests/03-distribution-day.test.ts |
| R17-c spaces around the CNIC are ignored | R17-c | tests/03-distribution-day.test.ts |
| R17-d an empty CNIC is refused | R17-d | tests/03-distribution-day.test.ts |
| R17-e the refusal has no CNIC | R17-e | tests/03-distribution-day.test.ts |
| R18-a a second ration the same day is refused | R18-a | tests/03-distribution-day.test.ts |
| R18-b the 1st and 31st of one month is refused | R18-b | tests/03-distribution-day.test.ts |
| R18-c 31 December then 1 January is accepted | R18-c | tests/03-distribution-day.test.ts |
| R18-d the same month next year is accepted | R18-d | tests/03-distribution-day.test.ts |
| R18-e two families on one day are accepted | R18-e | tests/03-distribution-day.test.ts |
| R18-f a family refused for stock can come back | R18-f | tests/03-distribution-day.test.ts |
| R18-g an earlier month entered later is accepted | R18-g | tests/03-distribution-day.test.ts |
| R18-h 29 February 2026 is refused | R18-h | tests/03-distribution-day.test.ts |
| R18-i 29 February 2028 is accepted | R18-i | tests/03-distribution-day.test.ts |
| R18-j a day-month-year date is refused | R18-j | tests/03-distribution-day.test.ts |
| R18-k day 32 is refused | R18-k | tests/03-distribution-day.test.ts |
| R18-l the month is remembered after reopening | R18-l | tests/03-distribution-day.test.ts |
| R18-m already served is reported before low stock | R18-m | tests/03-distribution-day.test.ts |
| R19-a 1 member gets the small package | R19-a | tests/03-distribution-day.test.ts |
| R19-b 4 members get the small package | R19-b | tests/03-distribution-day.test.ts |
| R19-c 5 members get the large package | R19-c | tests/03-distribution-day.test.ts |
| R19-d 20 members get the large package | R19-d | tests/03-distribution-day.test.ts |
| R19-e exactly a small package is enough | R19-e | tests/03-distribution-day.test.ts |
| R19-f one more than a small package leaves 1 | R19-f | tests/03-distribution-day.test.ts |
| R19-g flour one short is refused | R19-g | tests/03-distribution-day.test.ts |
| R19-h rice one short is refused | R19-h | tests/03-distribution-day.test.ts |
| R19-i sugar one short is refused | R19-i | tests/03-distribution-day.test.ts |
| R19-j oil one short is refused | R19-j | tests/03-distribution-day.test.ts |
| R19-k daal one short is refused | R19-k | tests/03-distribution-day.test.ts |
| R19-l flour one short for a large family is refused | R19-l | tests/03-distribution-day.test.ts |
| R19-m exactly a large package is enough | R19-m | tests/03-distribution-day.test.ts |
| R19-n every short item is named | R19-n | tests/03-distribution-day.test.ts |
| R19-o empty stock is refused | R19-o | tests/03-distribution-day.test.ts |
| R20-a a small package is taken from stock | R20-a | tests/03-distribution-day.test.ts |
| R20-b a large package is taken from stock | R20-b | tests/03-distribution-day.test.ts |
| R20-c two rations are both taken from stock | R20-c | tests/03-distribution-day.test.ts |
| R20-d the lower stock is kept after reopening | R20-d | tests/03-distribution-day.test.ts |
| R20-e data saved before this feature can give ration | R20-e | tests/03-distribution-day.test.ts |
| R21-a the first slip is SLIP-0001 | R21-a | tests/03-distribution-day.test.ts |
| R21-b the second slip is SLIP-0002 | R21-b | tests/03-distribution-day.test.ts |
| R21-c a refusal uses no slip number | R21-c | tests/03-distribution-day.test.ts |
| R21-d a new month continues the numbers | R21-d | tests/03-distribution-day.test.ts |
| R21-e numbers continue after reopening | R21-e | tests/03-distribution-day.test.ts |
| R21-f two desks number separately | R21-f | tests/03-distribution-day.test.ts |
| R21-g the tenth slip is SLIP-0010 | R21-g | tests/03-distribution-day.test.ts |

What the screen shows (today's date, the masked CNIC, the slip and package) is checked by hand, because the test tools cannot open a page.

## 7. Risks
- A refusal could change part of the stock. Every refused test compares the whole saved data.
- Data saved by earlier features could be lost when opened. R20-e checks this.
- The wrong date near midnight would put a ration in the wrong month. Check by hand that the screen shows the device's date.
- The full CNIC could appear on the screen. Check by hand after giving ration.
- The lead's tests may expect another slip format. The brief only asks for a slip number.
- Two tabs open at once each load the data when the button is pressed, so one ration does not overwrite another. Check by hand with two tabs.
