# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
All family rules go in lib/ration-desk.ts, keeping every existing name, input and output. A desk holds its own copy of the data, and the page saves that data in the browser. Tests for the acceptance criteria are written first, then the code. The screen only calls the rules; it repeats none of them. No new packages.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | maskCnic, createRationDesk, registerFamily, getFamily, getData, listFamilies |
| tests/01-families.test.ts | new | one test for each acceptance criterion, plus one for listFamilies |
| app/desk-storage.ts | new | loads and saves the desk data in the browser |
| app/families/page.tsx | new | the families screen |
| app/page.tsx | changed | a link to the families screen |

The stock, distribution and report methods of the desk stay "Not built yet" until their features.

## 3. Data
The families are kept in the order they were registered (the monthly report needs that order later). Values are saved with outer spaces removed.
```
{ families: [ { name: "Amina Bibi", cnic: "42101-1234567-1", phone: "03001234567",
                area: "Korangi", members: 5, income: 30000, status: "eligible" } ] }
```
The desk copies the data when it loads it and when it gives it out, so two desks never share anything.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| maskCnic(cnic) | full CNIC | 42101-*******-1 | R9 |
| createRationDesk(saved?) | saved data or nothing | a desk | R7 |
| registerFamily(input) | the family's details | { ok: true, status } or { ok: false, error } | R1 to R8, R10 |
| getFamily(cnic) | CNIC, outer spaces ignored | a copy of the family, or nothing | R7, R8 |
| getData() | nothing | a copy of all saved data | R10 |
| listFamilies(data) | saved data | copies of all families, in order | R8, R9 |

listFamilies is a new export. It is needed because the desk has no method that lists families, and the screen should not read the inside of the saved data itself.

How registerFamily works:
1. Remove outer spaces from name, CNIC and phone.
2. Check in this order and stop at the first wrong detail: name, CNIC, phone, area, members, income.
3. Check that the CNIC is not registered already.
4. Work out the status without dividing: eligible if income <= 8000 x members, review if income <= 12000 x members, otherwise not_eligible.
5. Save the family. Nothing is saved before every check has passed.

Error messages (each names its detail, and none contains a CNIC):

| Wrong detail | Message |
|---|---|
| Name | Enter the name of the head of the family. |
| CNIC | CNIC must look like 12345-1234567-1. |
| Phone | Phone must be 11 digits and start with 03. |
| Area | Choose an area from the list. |
| Members | Family members must be a whole number from 1 to 20. |
| Income | Income must be a whole number of rupees, 0 or more. |
| Already registered | This CNIC is already registered. |

## 5. Screens
The families screen has:
- A form with name, CNIC, phone, area (a dropdown of the five areas), members, monthly income and a Register button.
- After a successful save: a message with the status, and an empty form.
- After a refusal: the error message, and the typed values stay so they can be corrected.
- A list of registered families: name, masked CNIC, area, members and status. Review families are marked "supervisor must check". Nothing can be edited.

An empty members or income box must be passed on as "not a number", never as 0. Data is loaded after the page opens in the browser, and saved after each successful registration.

## 6. Test plan
All tests are in tests/01-families.test.ts. Each makes its own desk. A "refused" test checks that the result is not ok, the message names the detail, and nothing is saved.

| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a valid family is saved with its name | R1-a | tests/01-families.test.ts |
| R1-b empty name is refused | R1-b | tests/01-families.test.ts |
| R1-c one-character name is accepted | R1-c | tests/01-families.test.ts |
| R1-d name of only spaces is refused | R1-d | tests/01-families.test.ts |
| R1-e spaces around the name are removed | R1-e | tests/01-families.test.ts |
| R2-a correct CNIC is accepted | R2-a | tests/01-families.test.ts |
| R2-b 4 digits first is refused | R2-b | tests/01-families.test.ts |
| R2-c 6 digits first is refused | R2-c | tests/01-families.test.ts |
| R2-d 6 middle digits is refused | R2-d | tests/01-families.test.ts |
| R2-e 8 middle digits is refused | R2-e | tests/01-families.test.ts |
| R2-f no last digit is refused | R2-f | tests/01-families.test.ts |
| R2-g 2 last digits is refused | R2-g | tests/01-families.test.ts |
| R2-h CNIC without dashes is refused | R2-h | tests/01-families.test.ts |
| R2-i CNIC with a letter is refused | R2-i | tests/01-families.test.ts |
| R2-j spaces around the CNIC are removed | R2-j | tests/01-families.test.ts |
| R3-a 11-digit phone is accepted | R3-a | tests/01-families.test.ts |
| R3-b 10-digit phone is refused | R3-b | tests/01-families.test.ts |
| R3-c 12-digit phone is refused | R3-c | tests/01-families.test.ts |
| R3-d phone starting 04 is refused | R3-d | tests/01-families.test.ts |
| R3-e phone with a dash is refused | R3-e | tests/01-families.test.ts |
| R3-f spaces around the phone are removed | R3-f | tests/01-families.test.ts |
| R4-a all five areas are accepted | R4-a | tests/01-families.test.ts |
| R4-b Clifton is refused | R4-b | tests/01-families.test.ts |
| R4-c empty area is refused | R4-c | tests/01-families.test.ts |
| R4-d small-letter korangi is refused | R4-d | tests/01-families.test.ts |
| R5-a 0 members is refused | R5-a | tests/01-families.test.ts |
| R5-b 1 member is accepted | R5-b | tests/01-families.test.ts |
| R5-c 2 members is accepted | R5-c | tests/01-families.test.ts |
| R5-d 19 members is accepted | R5-d | tests/01-families.test.ts |
| R5-e 20 members is accepted | R5-e | tests/01-families.test.ts |
| R5-f 21 members is refused | R5-f | tests/01-families.test.ts |
| R5-g 2.5 members is refused | R5-g | tests/01-families.test.ts |
| R6-a income -1 is refused | R6-a | tests/01-families.test.ts |
| R6-b income 0 is eligible | R6-b | tests/01-families.test.ts |
| R6-c income 1 is eligible | R6-c | tests/01-families.test.ts |
| R6-d income 30000.50 is refused | R6-d | tests/01-families.test.ts |
| R7-a same CNIC is refused and first family unchanged | R7-a | tests/01-families.test.ts |
| R7-b different last digit is accepted | R7-b | tests/01-families.test.ts |
| R7-c lower income cannot replace a family | R7-c | tests/01-families.test.ts |
| R7-d same CNIC with spaces is refused | R7-d | tests/01-families.test.ts |
| R7-e shared phone is accepted | R7-e | tests/01-families.test.ts |
| R8-a 7999 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b 8000 per person is eligible | R8-b | tests/01-families.test.ts |
| R8-c 8001 per person is review | R8-c | tests/01-families.test.ts |
| R8-d 11999 per person is review | R8-d | tests/01-families.test.ts |
| R8-e 12000 per person is review | R8-e | tests/01-families.test.ts |
| R8-f 12001 per person is not eligible | R8-f | tests/01-families.test.ts |
| R8-g 8000.25 per person is review | R8-g | tests/01-families.test.ts |
| R8-h 12000.25 per person is not eligible | R8-h | tests/01-families.test.ts |
| R8-i one member at 8000 is eligible | R8-i | tests/01-families.test.ts |
| R8-j 20 members at 12000 each is review | R8-j | tests/01-families.test.ts |
| R8-k review and not eligible families are saved | R8-k | tests/01-families.test.ts |
| R8-l changing a returned family does not change its saved status | R8-l | tests/01-families.test.ts |
| R9-a CNIC is masked | R9-a | tests/01-families.test.ts |
| R9-b duplicate message has no CNIC | R9-b | tests/01-families.test.ts |
| R10-a wrong phone gives a message and saves nothing | R10-a | tests/01-families.test.ts |
| R10-b corrected family is accepted | R10-b | tests/01-families.test.ts |
| R10-c two wrong details save nothing | R10-c | tests/01-families.test.ts |
| R10-d message names the phone only | R10-d | tests/01-families.test.ts |
| R8 listFamilies returns all families in order | (listFamilies) | tests/01-families.test.ts |

R8-l and R9-a talk about the screen. The tests check the rules behind them; what the screen shows is checked by hand, because the test tools cannot open a page.

## 7. Risks
- An empty income box read as 0 would make a family eligible. Check by hand that it is refused.
- The full CNIC could appear in the family list or a message. Check the screen by hand after registering.
- The CNIC box shows what the volunteer types, so clear it after each successful save.
- The page is prepared before it reaches the browser, where saved data does not exist yet. Read the Next.js guide in node_modules/next/dist/docs/ first, and run `npm run build`.
- Saving before the data has loaded could wipe it. Check that families stay after a refresh.
- Damaged saved data would stop the screen loading. The spec does not cover this.
