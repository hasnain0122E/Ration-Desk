# Spec: Stock

- Feature: 02 Stock
- Status: Draft

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Stock runs out at the welfare desk without warning. Volunteers need to record what arrives and see what is left, so the desk knows when to order more before a family is turned away.

## 2. User stories
- As a volunteer, I want to add stock when it arrives, so that the desk knows how much it has.
- As a volunteer, I want to see the quantity of every item, so that I know what is left.
- As a supervisor, I want a warning when an item is running low, so that I can order more in time.
- As a volunteer, I want each family size to have a fixed package, so that every family gets a fair share.

## 3. Rules
- R11: The desk keeps 5 items: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). Every item starts at 0.
- R12: A volunteer adds stock when it arrives. The quantity is a whole number above 0.
- R13: A family's package depends on its size.

  | Package | Family size | Flour | Rice | Sugar | Oil | Daal |
  |---|---|---|---|---|---|---|
  | Small | 1 to 4 members | 10 | 5 | 2 | 2 | 2 |
  | Large | 5 or more members | 20 | 10 | 4 | 4 | 4 |

- R14: A warning is shown when an item is running low. An item is low when there is not enough of it for 5 Large packages: flour below 100, rice below 50, sugar below 20, oil below 20, daal below 20. Exactly that amount is not low.
- R15: The stock of an item can never go below 0.

## 4. Acceptance criteria
"A new desk" means a desk where nothing has been added. "Refused" means: a message says what is wrong, and no stock changes.

### R11: The 5 items
- R11-a: Given a new desk, when the stock is looked at, then it shows flour 0, rice 0, sugar 0, oil 0 and daal 0, and no other item.
- R11-b: Given a desk saved before stock existed, with 1 registered family, when it is opened, then every item is 0 and the family is still registered.
- R11-c: Given 100 kg of flour was added, when the desk is closed and opened again, then flour is 100.
- R11-d: Given two separate desks, when 100 kg of flour is added to one, then the other still has 0.

### R12: Adding stock
- R12-a: Given flour is 0, when 1 is added, then flour is 1.
- R12-b: Given flour is 0, when 0 is added, then it is refused.
- R12-c: Given flour is 0, when -1 is added, then it is refused.
- R12-d: Given flour is 0, when 2.5 is added, then it is refused.
- R12-e: Given flour is 0, when no quantity is typed, then it is refused.
- R12-f: Given flour is 100, when 50 is added, then flour is 150 and the other four items are unchanged.
- R12-g: Given a new desk, when 100 of each of the 5 items is added, then every item is 100.
- R12-h: Given a new desk, when 10 of "ghee" is added, then it is refused.
- R12-i: Given a new desk, when 10 of "Flour" (capital F) is added, then it is refused.
- R12-j: Given a new desk, when 0 of "ghee" is added, then it is refused and the message names the item only.

### R13: Package by family size
- R13-a: Given a family of 1, when its package is worked out, then it is flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-b: Given a family of 3, when its package is worked out, then it is flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-c: Given a family of 4, when its package is worked out, then it is flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-d: Given a family of 5, when its package is worked out, then it is flour 20, rice 10, sugar 4, oil 4, daal 4.
- R13-e: Given a family of 6, when its package is worked out, then it is flour 20, rice 10, sugar 4, oil 4, daal 4.
- R13-f: Given a family of 20, when its package is worked out, then it is flour 20, rice 10, sugar 4, oil 4, daal 4.

### R14: Low stock warning
- R14-a: Given flour is 99, when the stock is looked at, then flour is marked low.
- R14-b: Given flour is 100, when the stock is looked at, then flour is not marked low.
- R14-c: Given flour is 101, when the stock is looked at, then flour is not marked low.
- R14-d: Given rice is 49, when the stock is looked at, then rice is marked low.
- R14-e: Given rice is 50, when the stock is looked at, then rice is not marked low.
- R14-f: Given rice is 51, when the stock is looked at, then rice is not marked low.
- R14-g: Given sugar is 19, when the stock is looked at, then sugar is marked low.
- R14-h: Given sugar is 20, when the stock is looked at, then sugar is not marked low.
- R14-i: Given sugar is 21, when the stock is looked at, then sugar is not marked low.
- R14-j: Given oil is 19, when the stock is looked at, then oil is marked low.
- R14-k: Given oil is 20, when the stock is looked at, then oil is not marked low.
- R14-l: Given oil is 21, when the stock is looked at, then oil is not marked low.
- R14-m: Given daal is 19, when the stock is looked at, then daal is marked low.
- R14-n: Given daal is 20, when the stock is looked at, then daal is not marked low.
- R14-o: Given daal is 21, when the stock is looked at, then daal is not marked low.
- R14-p: Given a new desk, when the stock is looked at, then all 5 items are marked low, in the order flour, rice, sugar, oil, daal.
- R14-q: Given flour is 99 and marked low, when 1 is added, then flour is no longer marked low.

### R15: Never below 0
- R15-a: Given flour is 10, when -9 is added, then it is refused and flour stays 10.
- R15-b: Given flour is 10, when -10 is added, then it is refused and flour stays 10.
- R15-c: Given flour is 10, when -11 is added, then it is refused and flour stays 10.
- R15-d: Given flour is 10, when a copy of the stock that was looked at is changed to -1, then the desk's flour stays 10.

## 5. Edge cases
- Both the item and the quantity wrong: the message names the item.
- Stock cannot be taken away or corrected by hand. A negative quantity is refused.
- There is no upper limit on the quantity or on the stock.
- A desk saved before this feature has no stock: every item starts at 0 and the families are kept.

## 6. Not included
- Removing or correcting stock that was added by mistake
- A history of when stock arrived
- Changing the items, the package sizes or the low-stock amounts
- Giving ration, which reduces stock and refuses when there is not enough (Feature 3)

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When is an item running low? (decided in the project; the client was not asked) | When there is not enough for 5 Large packages. |

## 8. Change log
- v1 (2026-12-14): first version, from the client brief.
