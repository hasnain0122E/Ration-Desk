# Spec: Distribution Day

- Feature: 03 Distribution Day
- Status: Draft

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Some families collect ration twice, and nothing shows who should get it. On distribution day a volunteer needs to give each eligible family its package once a month, with a slip number, so the desk's stock and records stay right.

## 2. User stories
- As a volunteer, I want to give a family its ration by CNIC, so that only registered and eligible families get it.
- As a volunteer, I want a clear message when a family is refused, so that I can explain why.
- As a supervisor, I want each family served only once a month, so that ration reaches more families.
- As a volunteer, I want a slip number for every ration, so that I can find that ration again.

## 3. Rules
- R16: Only eligible families get ration. Review and not eligible families are refused with a clear message.
- R17: A CNIC that is not registered is refused.
- R18: A family gets ration only once in a calendar month.
- R19: The family gets the package for its size (small for 1 to 4 members, large for 5 or more). If there is not enough of any item, the ration is refused and nothing changes.
- R20: Giving ration takes the package out of the stock.
- R21: Every ration gets its own slip number: SLIP-0001, then SLIP-0002, and so on, counting up by 1.

## 4. Acceptance criteria
"A ready desk" means: one family is registered (Amina Bibi, CNIC 42101-1234567-1, 4 members, income Rs 32,000, so eligible), the stock has 100 of every item, no ration has been given, and the date is 2026-12-14. Each criterion changes only what it mentions.

"Refused" means: a message says why, the stock does not change, no ration is recorded and no slip number is used.

Packages are written in the order flour, rice, sugar, oil, daal. Small is 10, 5, 2, 2, 2. Large is 20, 10, 4, 4, 4.

### R16: Only eligible families
- R16-a: Given income Rs 32,000 (8,000 per person, eligible), when ration is given, then it is accepted.
- R16-b: Given income Rs 31,996 (7,999 per person, eligible), when ration is given, then it is accepted.
- R16-c: Given income Rs 32,004 (8,001 per person, review), when ration is given, then it is refused and the message says a supervisor must check.
- R16-d: Given income Rs 48,000 (12,000 per person, review), when ration is given, then it is refused and the message says a supervisor must check.
- R16-e: Given income Rs 48,004 (12,001 per person, not eligible), when ration is given, then it is refused and the message says the family is not eligible.
- R16-f: Given a review family and 0 stock, when ration is given, then the message says a supervisor must check.

### R17: Registered CNIC
- R17-a: Given CNIC 42101-7654321-2 is not registered, when ration is given to it, then it is refused and the message says it is not registered.
- R17-b: Given CNIC 42101-1234567-2 (1 digit differs from a registered one), when ration is given to it, then it is refused.
- R17-c: Given " 42101-1234567-1 " (spaces around it), when ration is given, then it is accepted.
- R17-d: Given an empty CNIC, when ration is given, then it is refused.
- R17-e: Given CNIC 42101-7654321-2 is not registered, when it is refused, then the message does not contain 42101-7654321-2.

### R18: Once a month
- R18-a: Given ration was given on 2026-12-14, when it is asked again on 2026-12-14, then it is refused and the message says the family already got ration this month.
- R18-b: Given ration was given on 2026-12-01, when it is asked again on 2026-12-31, then it is refused.
- R18-c: Given ration was given on 2026-12-31, when it is asked on 2027-01-01, then it is accepted.
- R18-d: Given ration was given on 2026-12-14, when it is asked on 2027-12-14, then it is accepted.
- R18-e: Given one family got ration on 2026-12-14, when a second eligible family asks on 2026-12-14, then it is accepted.
- R18-f: Given a family was refused because flour was 9, when 1 kg of flour is added and it asks again the same day, then it is accepted.
- R18-g: Given ration was given on 2027-01-05, when ration is given for 2026-12-20, then it is accepted.
- R18-h: Given the date 2026-02-29 (does not exist), when ration is given, then it is refused and the message is about the date.
- R18-i: Given the date 2028-02-29 (exists), when ration is given, then it is accepted.
- R18-j: Given the date 14-12-2026 (wrong order), when ration is given, then it is refused.
- R18-k: Given the date 2026-12-32, when ration is given, then it is refused.
- R18-l: Given ration was given on 2026-12-14, when the desk is closed, opened again and asked on 2026-12-15, then it is refused.
- R18-m: Given ration was given this month and the stock is now 0, when it is asked again, then the message says the family already got ration this month.

### R19: Package and enough stock
- R19-a: Given a family of 1 with income Rs 8,000, when ration is given, then it gets the small package.
- R19-b: Given a family of 4, when ration is given, then it gets the small package.
- R19-c: Given a family of 5 with income Rs 40,000, when ration is given, then it gets the large package.
- R19-d: Given a family of 20 with income Rs 160,000, when ration is given, then it gets the large package.
- R19-e: Given stock of exactly 10, 5, 2, 2, 2 and a family of 4, when ration is given, then it is accepted and every item is 0.
- R19-f: Given stock of 11, 6, 3, 3, 3 and a family of 4, when ration is given, then it is accepted and every item is 1.
- R19-g: Given flour is 9 and a family of 4, when ration is given, then it is refused and the message names flour.
- R19-h: Given rice is 4 and a family of 4, when ration is given, then it is refused and the message names rice.
- R19-i: Given sugar is 1 and a family of 4, when ration is given, then it is refused and the message names sugar.
- R19-j: Given oil is 1 and a family of 4, when ration is given, then it is refused and the message names oil.
- R19-k: Given daal is 1 and a family of 4, when ration is given, then it is refused and the message names daal.
- R19-l: Given flour is 19 and a family of 5, when ration is given, then it is refused and the message names flour.
- R19-m: Given stock of exactly 20, 10, 4, 4, 4 and a family of 5, when ration is given, then it is accepted and every item is 0.
- R19-n: Given flour is 9 and oil is 1, when ration is given, then it is refused and the message names both flour and oil.
- R19-o: Given every item is 0, when ration is given, then it is refused.

### R20: Stock goes down
- R20-a: Given 100 of every item and a family of 4, when ration is given, then the stock is 90, 95, 98, 98, 98.
- R20-b: Given 100 of every item and a family of 5, when ration is given, then the stock is 80, 90, 96, 96, 96.
- R20-c: Given 100 of every item, when a family of 4 and a family of 5 get ration, then the stock is 70, 85, 94, 94, 94.
- R20-d: Given ration was given to a family of 4, when the desk is closed and opened again, then the stock is still 90, 95, 98, 98, 98.
- R20-e: Given a desk saved before this feature, with 1 eligible family and 100 of every item, when ration is given, then it is accepted with slip SLIP-0001.

### R21: Slip numbers
- R21-a: Given no ration has been given, when the first one is given, then the slip is SLIP-0001.
- R21-b: Given 1 ration was given, when a second family gets ration, then the slip is SLIP-0002.
- R21-c: Given 1 ration was given and a later request was refused, when the next ration is given, then the slip is SLIP-0002.
- R21-d: Given a family got SLIP-0001 in December 2026, when it gets ration in January 2027, then the slip is SLIP-0002.
- R21-e: Given SLIP-0001 was given, when the desk is closed and opened again and another ration is given, then the slip is SLIP-0002.
- R21-f: Given two separate desks, when each gives its first ration, then both slips are SLIP-0001.
- R21-g: Given 9 rations were given, when the tenth is given, then the slip is SLIP-0010.

## 5. Edge cases
- Several reasons to refuse: the message gives the first, in this order: date, not registered, review or not eligible, already served this month, not enough stock.
- The month is taken from the date of the ration. The order in which rations are entered does not matter.
- After SLIP-9999 comes SLIP-10000.
- A desk saved before this feature has no rations: the first slip is SLIP-0001.
- On the screen the date is today's date on the desk's device, and the volunteer cannot change it.
- On the screen the CNIC is shown only like 42101-*******-1 (R9).

## 6. Not included
- Cancelling or correcting a ration
- A supervisor approving a review family
- Printing slips
- A list of past rations
- The monthly report (Feature 4)

## 7. Questions and client answers
The client was not asked. These were decided in the project.

| Question | Decision |
|---|---|
| What does a slip number look like? | SLIP-0001, counting up by 1 and never starting again. |
| What does "once a month" mean? | Once in a calendar month, not once every 30 days. |
| Can the volunteer choose the date on the screen? | No. It is today's date. |

## 8. Change log
- v1 (2026-12-14): first version, from the client brief. Gaps filled with simple defaults.
