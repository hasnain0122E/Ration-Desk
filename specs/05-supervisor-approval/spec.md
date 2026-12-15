# Spec: Supervisor Approval

- Feature: 05 Supervisor Approval (client change request after release; not in CLIENT-BRIEF.md)
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Families with income per person from Rs 8,001 to Rs 12,000 get the status review and cannot get ration, but nobody can check them yet. A supervisor needs one place to see these families and to approve or decline each one, so that a family in real need gets ration and a family that is not in need does not.

## 2. User stories
- As a supervisor, I want a list of all families in review, so that I can see who is waiting for my decision.
- As a supervisor, I want to approve a review family, so that it can get ration on distribution day.
- As a supervisor, I want to decline a review family, so that it leaves the waiting list and gets no ration.
- As a supervisor, I want a clear message when I try to decide on a family that is not in review, so that I do not change a family by mistake.
- As a volunteer, I want a decision to stay after the desk is closed and opened again, so that nobody has to decide twice.

## 3. Rules
- R27: The supervisor can see the list of all families whose status is review, in the order they were registered. Each family shows head of family, hidden CNIC, area, number of members and monthly income.
- R28: Approving a review family changes its status to eligible. It leaves the review list, can get ration on distribution day, and is on the monthly report's missed list if it gets none.
- R29: Declining a review family changes its status to not eligible. It leaves the review list and can never get ration.
- R30: Only a family whose status is review can be approved or declined. For a family that is eligible, not eligible or not registered, the action is refused with a clear message and nothing changes.
- R31: An approval or a decline stays after the desk is closed and opened again.

## 4. Acceptance criteria
"An approval desk" means these registered families, 100 of every item in stock, and no ration given:

| Short name | Head of family | CNIC | Phone | Area | Members | Income | Status |
|---|---|---|---|---|---|---|---|
| Amina | Amina Bibi | 42101-1111111-1 | 03001234567 | Korangi | 4 | 32,000 | eligible |
| Rabia | Rabia Bibi | 42101-4444444-4 | 03211234567 | Orangi | 4 | 40,000 | review |
| Shazia | Shazia Perveen | 42101-6666666-6 | 03331234567 | Lyari | 5 | 50,000 | review |
| Nadia | Nadia Khan | 42101-5555555-5 | 03451234567 | Lyari | 4 | 60,000 | not eligible |

Families are registered in the order Amina, Rabia, Shazia, Nadia. "Refused" means: a message says why, and nothing is changed or saved. "Unknown CNIC" means 42101-9999999-9, which is not registered. The date is 2026-12-14 and "the December report" is the report for 2026-12.

### R27: The review list
- R27-a: Given an approval desk, when the review list is asked for, then it holds Rabia and Shazia, in that order.
- R27-b: Given Rabia in the list, then it shows the head of family Rabia Bibi, CNIC 42101-4444444-4, area Orangi, 4 members and income Rs 40,000.
- R27-c: Given a desk with only Amina and Nadia, when the review list is asked for, then it is empty.
- R27-d: Given a desk with no families, when the review list is asked for, then it is empty.
- R27-e: Given Shazia is registered before Rabia, when the review list is asked for, then it holds Shazia, then Rabia.
- R27-f: Given a family with 4 members and income Rs 32,004 (8,001 per person), when the review list is asked for, then the family is in it.
- R27-g: Given a family with 4 members and income Rs 48,000 (12,000 per person), when the review list is asked for, then the family is in it.
- R27-h: Given a family with 4 members and income Rs 32,000 (8,000 per person) and one with income Rs 48,004 (12,001 per person), when the review list is asked for, then neither is in it.
- R27-i: Given an approval desk, when the review list is asked for, then the families, stock and rations are unchanged.
- R27-j: Given the review list was asked for, when its first entry is changed by the caller, then Rabia's saved status is still review.
- R27-k: Given Rabia in the list, when the CNIC is shown on the screen, then it reads 42101-*******-4.

### R28: Approve
- R28-a: Given an approval desk, when Rabia is approved, then it succeeds and Rabia's status is eligible.
- R28-b: Given Rabia is in review and is refused ration on 2026-12-14, when Rabia is approved and ration is given on 2026-12-14, then ration is given.
- R28-c: Given an approval desk, when Rabia is approved, then the review list holds only Shazia.
- R28-d: Given an approval desk, when Rabia is approved, then Shazia is still review, Amina is still eligible and Nadia is still not eligible.
- R28-e: Given an approval desk, when Rabia is approved, then her name, phone, area, members and income are unchanged.
- R28-f: Given an approval desk, when Rabia is approved and the December report is made, then the families not served are Amina and Rabia, in that order.
- R28-g: Given Rabia is approved and got ration on 2026-12-14, when the December report is made, then 1 family was served, in Orangi.
- R28-h: Given an approval desk, when " 42101-4444444-4 " (spaces around it) is approved, then Rabia is approved.
- R28-i: Given a family with 4 members and income Rs 32,004 (8,001 per person), when it is approved, then it is eligible.
- R28-j: Given a family with 4 members and income Rs 48,000 (12,000 per person), when it is approved, then it is eligible.
- R28-k: Given Rabia is approved, when ration is given on 2026-12-14, then the stock goes down by the package of 4 members: 10, 5, 2, 2, 2.

### R29: Decline
- R29-a: Given an approval desk, when Rabia is declined, then it succeeds and Rabia's status is not eligible.
- R29-b: Given Rabia is declined, when ration is given to her on 2026-12-14, then it is refused with "This family is not eligible for ration." and no slip is made.
- R29-c: Given an approval desk, when Rabia is declined, then the review list holds only Shazia.
- R29-d: Given an approval desk, when Rabia is declined, then Shazia is still review, Amina is still eligible and Nadia is still not eligible.
- R29-e: Given an approval desk, when Rabia is declined, then her name, phone, area, members and income are unchanged.
- R29-f: Given Rabia is declined, when the December report is made, then the families not served are only Amina.
- R29-g: Given Rabia is declined, when Rabia is registered again with a lower income, then it is refused and she stays not eligible.
- R29-h: Given an approval desk, when " 42101-4444444-4 " (spaces around it) is declined, then Rabia is declined.
- R29-i: Given Rabia is declined, when ration is given to her, then the stock is unchanged.

### R30: Only a review family
- R30-a: Given Amina is eligible, when she is approved, then it is refused with a message that only a family in review can be approved, and she is still eligible.
- R30-b: Given Amina is eligible, when she is declined, then it is refused with a message that only a family in review can be declined, and she is still eligible and still gets ration.
- R30-c: Given Nadia is not eligible, when she is approved, then it is refused and she is still not eligible.
- R30-d: Given Nadia is not eligible, when she is declined, then it is refused and she is still not eligible.
- R30-e: Given the unknown CNIC, when it is approved, then it is refused with "This CNIC is not registered." and no family is added.
- R30-f: Given the unknown CNIC, when it is declined, then it is refused with "This CNIC is not registered." and no family is added.
- R30-g: Given Rabia is approved, when she is approved again, then it is refused and she is still eligible.
- R30-h: Given Rabia is declined, when she is declined again, then it is refused and she is still not eligible.
- R30-i: Given Rabia is approved, when she is declined, then it is refused and she is still eligible.
- R30-j: Given Rabia is declined, when she is approved, then it is refused and she is still not eligible.
- R30-k: Given a family with 4 members and income Rs 32,000 (8,000 per person, eligible), when it is approved, then it is refused. Given income Rs 48,004 (12,001 per person, not eligible), when it is declined, then it is refused.
- R30-l: Given an empty CNIC, when it is approved or declined, then it is refused with "This CNIC is not registered."
- R30-m: Given any refused approval or decline, then the saved data is exactly as before.
- R30-n: Given Amina's approval is refused, then the message does not contain her full CNIC 42101-1111111-1.

### R31: Decisions are kept
- R31-a: Given Rabia is approved, when the desk is closed and opened again, then Rabia is eligible and ration can be given to her.
- R31-b: Given Rabia is declined, when the desk is closed and opened again, then Rabia is not eligible and ration is refused.
- R31-c: Given Rabia is approved, when the desk is closed and opened again, then the review list holds only Shazia.
- R31-d: Given nobody is approved or declined, when the desk is closed and opened again, then the review list still holds Rabia and Shazia.
- R31-e: Given Rabia is approved and the desk is opened again, when Rabia is approved once more, then it is refused.
- R31-f: Given a desk saved before this feature, with a review family, when it is opened, then the family can be approved.
- R31-g: Given Rabia is approved and the desk is opened again, when the December report is made, then Rabia is in the families not served.

## 5. Edge cases
- Spaces before or after the CNIC: ignored, as in registration.
- A decision cannot be taken back. A declined family can be registered again only if it has a new CNIC, because one CNIC can be registered only once (R7).
- Approving a family does not give it ration. It only lets it get ration at the desk.
- The status is the only thing that changes. Nothing else about a family changes, and no ration is made or removed.
- A refused action changes nothing and saves nothing.
- The review list holds full CNICs for the program. On screen and in messages a CNIC is shown only like 42101-*******-1.
- When two browser tabs are open, each decision is applied to the data saved at that moment. A family decided in one tab is refused in the other.

## 6. Not included
- Taking back an approval or a decline
- Typing a reason for a decision
- Recording who decided and when
- Approving or declining several families at once
- Changing income, members or any other detail of a family
- Logging in or separate rights for supervisors and volunteers
- Giving ration (Feature 3)

## 7. Questions and client answers
The client was not asked. These were decided in the project.

| Question | Decision |
|---|---|
| Can a decision be undone? | No. It is final. Not asked, not built. |
| Is a reason needed for a decline? | No. |
| Who may use the approval screen? | Anyone at the desk. There are no logins in this project. |
| Does approving give ration at once? | No. The family gets ration at the desk like any eligible family. |
| In what order is the review list shown? | The order the families were registered. |
| Which income is shown? | The monthly income of the whole family. |
| What if the status is not review? | Refused with a message, nothing changes. |

## 8. Change log
- v1 (2026-12-15): first version, from a client change request after release. Gaps filled with simple defaults. Rule R8-l and the "not included" list of Feature 1 are updated: the status of a review family can now be changed, but only by approving or declining it (R28, R29).
