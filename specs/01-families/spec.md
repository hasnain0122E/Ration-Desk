# Spec: Families

- Feature: 01 Families
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The welfare desk keeps families in a register, so some collect ration twice. Volunteers need to register each family once, with checked details, so the desk knows who can get ration.

## 2. User stories
- As a volunteer, I want to register a family, so that the desk knows who they are and whether they can get ration.
- As a volunteer, I want a clear message when a detail is wrong, so that I can correct it with the family still at the desk.
- As a supervisor, I want a family that needs review to be marked when it is registered, so that I can check it before they get ration.

## 3. Rules
- R1: A family cannot be registered without the name of its head.
- R2: The CNIC is 5 digits, a dash, 7 digits, a dash and 1 digit, like 42101-1234567-1.
- R3: The phone number is exactly 11 digits and starts with 03.
- R4: The area is one of Naya Nazimabad, Orangi, Korangi, Lyari or Malir.
- R5: The number of family members is a whole number from 1 to 20.
- R6: The monthly income of the whole family is a whole number of rupees.
- R7: One CNIC can be registered only once.
- R8: Income per person is the family income divided by the number of members.
  - Up to Rs 8,000: eligible.
  - More than Rs 8,000 and up to Rs 12,000: review (a supervisor must check; no ration yet).
  - More than Rs 12,000: not eligible.
- R9: The full CNIC is never shown on the screen, only like 42101-*******-1.
- R10: If anything is wrong, nothing is saved and a clear message is shown.

## 4. Acceptance criteria
"A valid family" below means: head's name Amina Bibi, CNIC 42101-1234567-1, phone 03001234567, area Korangi, 5 members, monthly income Rs 30,000, and no family registered yet. Each criterion changes only what it mentions.

"Refused" means: a message says which detail is wrong, and nothing is saved.

### R1: Name
- R1-a: Given a valid family, when it is registered, then it is saved with the name Amina Bibi.
- R1-b: Given a valid family with an empty name (0 characters), when it is registered, then it is refused.
- R1-c: Given a valid family with the 1-character name "A", when it is registered, then it is accepted.
- R1-d: Given a name made of 3 spaces, when the family is registered, then it is refused.
- R1-e: Given the name "  Amina Bibi  ", when the family is registered, then it is saved as "Amina Bibi".

### R2: CNIC
- R2-a: Given CNIC 42101-1234567-1, when the family is registered, then it is accepted.
- R2-b: Given CNIC 4210-1234567-1 (4 digits first), when the family is registered, then it is refused.
- R2-c: Given CNIC 421011-1234567-1 (6 digits first), when the family is registered, then it is refused.
- R2-d: Given CNIC 42101-123456-1 (6 digits in the middle), when the family is registered, then it is refused.
- R2-e: Given CNIC 42101-12345678-1 (8 digits in the middle), when the family is registered, then it is refused.
- R2-f: Given CNIC 42101-1234567- (0 digits at the end), when the family is registered, then it is refused.
- R2-g: Given CNIC 42101-1234567-12 (2 digits at the end), when the family is registered, then it is refused.
- R2-h: Given CNIC 4210112345671 (no dashes), when the family is registered, then it is refused.
- R2-i: Given CNIC 42101-12345A7-1 (a letter), when the family is registered, then it is refused.
- R2-j: Given CNIC " 42101-1234567-1 " (spaces around it), when the family is registered, then it is saved as 42101-1234567-1.

### R3: Phone
- R3-a: Given phone 03001234567 (11 digits), when the family is registered, then it is accepted.
- R3-b: Given phone 0300123456 (10 digits), when the family is registered, then it is refused.
- R3-c: Given phone 030012345678 (12 digits), when the family is registered, then it is refused.
- R3-d: Given phone 04001234567 (starts with 04), when the family is registered, then it is refused.
- R3-e: Given phone 0300-1234567 (a dash), when the family is registered, then it is refused.
- R3-f: Given phone " 03001234567 " (spaces around it), when the family is registered, then it is saved as 03001234567.

### R4: Area
- R4-a: Given any one of Naya Nazimabad, Orangi, Korangi, Lyari or Malir, when the family is registered, then it is accepted.
- R4-b: Given area Clifton, when the family is registered, then it is refused.
- R4-c: Given an empty area, when the family is registered, then it is refused.
- R4-d: Given area korangi (small k), when the family is registered, then it is refused.

### R5: Family members
- R5-a: Given 0 members, when the family is registered, then it is refused.
- R5-b: Given 1 member, when the family is registered, then it is accepted.
- R5-c: Given 2 members, when the family is registered, then it is accepted.
- R5-d: Given 19 members, when the family is registered, then it is accepted.
- R5-e: Given 20 members, when the family is registered, then it is accepted.
- R5-f: Given 21 members, when the family is registered, then it is refused.
- R5-g: Given 2.5 members, when the family is registered, then it is refused.

### R6: Monthly income
- R6-a: Given income Rs -1, when the family is registered, then it is refused.
- R6-b: Given income Rs 0, when the family is registered, then it is accepted as eligible.
- R6-c: Given income Rs 1, when the family is registered, then it is accepted as eligible.
- R6-d: Given income Rs 30000.50, when the family is registered, then it is refused.

### R7: Same CNIC
- R7-a: Given a family is registered with CNIC 42101-1234567-1, when another family with a different name and phone is registered with the same CNIC, then it is refused and the first family is unchanged.
- R7-b: Given a family is registered with CNIC 42101-1234567-1, when a family is registered with CNIC 42101-1234567-2, then it is accepted.
- R7-c: Given a not eligible family is registered with CNIC 42101-1234567-1, when the same CNIC is registered again with a lower income, then it is refused and the family stays not eligible.
- R7-d: Given CNIC 42101-1234567-1 is registered, when " 42101-1234567-1 " is registered, then it is refused.
- R7-e: Given a family with phone 03001234567 is registered, when a family with another CNIC and the same phone is registered, then it is accepted.

### R8: Status from income per person
Each family here has 4 members unless stated.
- R8-a: Given income Rs 31,996 (7,999 per person), when registered, then the status is eligible.
- R8-b: Given income Rs 32,000 (8,000 per person), when registered, then the status is eligible.
- R8-c: Given income Rs 32,004 (8,001 per person), when registered, then the status is review.
- R8-d: Given income Rs 47,996 (11,999 per person), when registered, then the status is review.
- R8-e: Given income Rs 48,000 (12,000 per person), when registered, then the status is review.
- R8-f: Given income Rs 48,004 (12,001 per person), when registered, then the status is not eligible.
- R8-g: Given income Rs 32,001 (8,000.25 per person), when registered, then the status is review.
- R8-h: Given income Rs 48,001 (12,000.25 per person), when registered, then the status is not eligible.
- R8-i: Given 1 member and income Rs 8,000, when registered, then the status is eligible.
- R8-j: Given 20 members and income Rs 240,000 (12,000 per person), when registered, then the status is review.
- R8-k: Given a family whose status is review or not eligible, when it is registered with valid details, then it is saved with that status.
- R8-l: Given a family with status review, when a supervisor looks at it, then the status is shown and cannot be changed by editing the family. Only approving or declining it (Feature 5, R28 and R29) changes it.

### R9: Hidden CNIC
- R9-a: Given a registered family with CNIC 42101-1234567-1, when it is shown on the screen, then the CNIC reads 42101-*******-1.
- R9-b: Given CNIC 42101-1234567-1 is already registered, when it is registered again, then the refusal message does not contain 42101-1234567-1.

### R10: Wrong details
- R10-a: Given a valid family with phone 12345, when it is registered, then a message says the phone number is wrong and no family is saved.
- R10-b: Given a registration was refused for phone 12345, when the same family is registered with phone 03001234567, then it is accepted.
- R10-c: Given a family with 0 members and phone 12345, when it is registered, then it is refused with a message and no family is saved.
- R10-d: Given a valid family with phone 12345 and 0 members, when it is registered, then the message names the phone number only.

## 5. Edge cases
- Spaces before or after the name, CNIC or phone number: ignored.
- Several wrong details: the message names the first one, in the order name, CNIC, phone, area, members, income.
- A family with 0 members: refused before any income per person is worked out.
- Income per person that is not a whole number: compared as it is, without rounding.
- A CNIC whose first registration was refused: it can still be registered.
- A phone number written as +923001234567: refused.
- Two families with the same phone number or the same head's name: allowed if the CNICs differ (the brief limits only the CNIC).

## 6. Not included
- Deleting or editing families
- SMS or WhatsApp messages
- Printing
- Giving ration (Feature 3)
- A supervisor changing the status of a review family (done in Feature 5)
- A list of registered families

## 7. Questions and client answers
Not used in this project. Where the brief is silent, the choice is written in the rules, criteria and edge cases above.

## 8. Change log
- v1 (2026-12-14): first version, from the client brief. No client meeting; gaps filled with simple defaults.
- v2 (2026-12-14): removed the list of families; the desk records only the number of family members.
- v3 (2026-12-15): R8-l and the "not included" list updated for Feature 5 (Supervisor Approval).
