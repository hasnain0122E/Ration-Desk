# Plan: Stock

- Spec: specs/02-stocks/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
All stock rules go in lib/ration-desk.ts, keeping every existing name, input and output. One function is added, packageFor, so that R13 can be tested now and used by distribution later. The stock is saved with the families in the same desk data. Tests are written first, then the code, then the screen, which only calls the rules. No new packages.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | addStock, getStock, getLowStockItems, packageFor; stock in the saved data |
| AGENTS.md | changed | adds packageFor to section 10 (function names) |
| tests/02-stocks.test.ts | new | one test for each acceptance criterion |
| app/stock/page.tsx | new | the stock screen |
| app/page.tsx | changed | a link to the stock screen |

app/desk-storage.ts is used as it is. The distribution and report methods of the desk stay "Not built yet".

## 3. Data
The saved data gets a stock field next to the families. Data saved by Feature 1 has no stock field, so it is read as 0 for every item.
```
{ families: [ ... ],
  stock: { flour: 100, rice: 50, sugar: 20, oil: 20, daal: 0 } }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| createRationDesk(saved?) | saved data, with or without stock | a desk | R11 |
| getStock() | nothing | a copy of the quantity of all 5 items | R11, R15 |
| addStock(item, quantity) | item name, quantity | { ok: true } or { ok: false, error } | R12, R15 |
| getLowStockItems() | nothing | the low items, in the order of the item list | R14 |
| packageFor(members) (new) | family size, 1 to 20 | a new copy of the quantity of all 5 items | R13 |

How addStock works:
1. Refuse an item that is not exactly one of the 5 names.
2. Refuse a quantity that is not a whole number above 0.
3. Add the quantity to that item. Nothing changes before both checks have passed.

The package sizes and the low-stock amounts are each written once. The low amounts are 5 Large packages, worked out from the Large package.

Error messages:

| Wrong detail | Message |
|---|---|
| Item | Choose an item from the list. |
| Quantity | Quantity must be a whole number above 0. |

## 5. Screens
The stock screen has:
- A table of the 5 items with their unit (kg or litres) and quantity. A low item is marked "Running low" in words.
- A form with an item dropdown, a quantity box and an "Add stock" button.
- After a successful add: a message with the quantity and item, an updated table and an empty quantity box.
- After a refusal: the error message, and the chosen values stay so they can be corrected.

An empty quantity box must be passed on as "not a number", never as 0. Data is loaded after the page opens in the browser, and saved after each successful add.

## 6. Test plan
All tests are in tests/02-stocks.test.ts. Each makes its own desk. A "refused" test checks that the result is not ok, the message names what is wrong, and the saved data is unchanged.

| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a a new desk has the 5 items at 0 | R11-a | tests/02-stocks.test.ts |
| R11-b data saved without stock opens with 0 stock | R11-b | tests/02-stocks.test.ts |
| R11-c stock is kept when the desk is opened again | R11-c | tests/02-stocks.test.ts |
| R11-d two desks do not share stock | R11-d | tests/02-stocks.test.ts |
| R12-a adding 1 is accepted | R12-a | tests/02-stocks.test.ts |
| R12-b adding 0 is refused | R12-b | tests/02-stocks.test.ts |
| R12-c adding -1 is refused | R12-c | tests/02-stocks.test.ts |
| R12-d adding 2.5 is refused | R12-d | tests/02-stocks.test.ts |
| R12-e a missing quantity is refused | R12-e | tests/02-stocks.test.ts |
| R12-f added stock is summed for that item only | R12-f | tests/02-stocks.test.ts |
| R12-g all 5 items can be added | R12-g | tests/02-stocks.test.ts |
| R12-h ghee is refused | R12-h | tests/02-stocks.test.ts |
| R12-i Flour with a capital is refused | R12-i | tests/02-stocks.test.ts |
| R12-j wrong item and quantity names the item | R12-j | tests/02-stocks.test.ts |
| R13-a 1 member gets the small package | R13-a | tests/02-stocks.test.ts |
| R13-b 3 members get the small package | R13-b | tests/02-stocks.test.ts |
| R13-c 4 members get the small package | R13-c | tests/02-stocks.test.ts |
| R13-d 5 members get the large package | R13-d | tests/02-stocks.test.ts |
| R13-e 6 members get the large package | R13-e | tests/02-stocks.test.ts |
| R13-f 20 members get the large package | R13-f | tests/02-stocks.test.ts |
| R14-a flour 99 is low | R14-a | tests/02-stocks.test.ts |
| R14-b flour 100 is not low | R14-b | tests/02-stocks.test.ts |
| R14-c flour 101 is not low | R14-c | tests/02-stocks.test.ts |
| R14-d rice 49 is low | R14-d | tests/02-stocks.test.ts |
| R14-e rice 50 is not low | R14-e | tests/02-stocks.test.ts |
| R14-f rice 51 is not low | R14-f | tests/02-stocks.test.ts |
| R14-g sugar 19 is low | R14-g | tests/02-stocks.test.ts |
| R14-h sugar 20 is not low | R14-h | tests/02-stocks.test.ts |
| R14-i sugar 21 is not low | R14-i | tests/02-stocks.test.ts |
| R14-j oil 19 is low | R14-j | tests/02-stocks.test.ts |
| R14-k oil 20 is not low | R14-k | tests/02-stocks.test.ts |
| R14-l oil 21 is not low | R14-l | tests/02-stocks.test.ts |
| R14-m daal 19 is low | R14-m | tests/02-stocks.test.ts |
| R14-n daal 20 is not low | R14-n | tests/02-stocks.test.ts |
| R14-o daal 21 is not low | R14-o | tests/02-stocks.test.ts |
| R14-p a new desk has all 5 items low, in order | R14-p | tests/02-stocks.test.ts |
| R14-q adding stock removes the warning | R14-q | tests/02-stocks.test.ts |
| R15-a adding -9 to 10 is refused | R15-a | tests/02-stocks.test.ts |
| R15-b adding -10 to 10 is refused | R15-b | tests/02-stocks.test.ts |
| R15-c adding -11 to 10 is refused | R15-c | tests/02-stocks.test.ts |
| R15-d changing the returned stock changes nothing | R15-d | tests/02-stocks.test.ts |

What the screen shows (units, the "Running low" mark, messages, an empty quantity box) is checked by hand, because the test tools cannot open a page.

## 7. Risks
- Families saved by Feature 1 could be lost, or the stock could be missing, when old data is opened. R11-b checks this.
- An empty quantity box read as 0 would give a confusing result. Check by hand that it is refused.
- Saving before the data has loaded could wipe it. Check that stock and families stay after a refresh.
- The page is prepared before it reaches the browser, where saved data does not exist yet. Read the Next.js guide in node_modules/next/dist/docs/ first, and run `npm run build`.
- The lead's tests do not know about packageFor. No existing name changes, so they are not affected.
- R15 also matters when ration is given. Feature 3 must test it there.
