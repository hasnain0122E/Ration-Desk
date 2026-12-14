import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  ITEMS,
  packageFor,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

// Spec: specs/02-stocks/spec.md. All names, CNICs and phone numbers are made up.

const NOTHING: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
const SMALL: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

/** A new desk with the given quantities added. */
function deskWith(stock: Partial<Record<Item, number>> = {}) {
  const desk = createRationDesk();
  for (const [item, quantity] of Object.entries(stock)) {
    expect(desk.addStock(item, quantity)).toEqual({ ok: true });
  }
  return desk;
}

/** What the page does: save the data as text, then open a desk from it. */
function reopen(desk: RationDesk) {
  return createRationDesk(JSON.parse(JSON.stringify(desk.getData())));
}

/** Refused: the message says what is wrong, and nothing is changed. */
function expectRefused(desk: RationDesk, item: string, quantity: number, wrong: RegExp) {
  const before = desk.getData();
  const result = desk.addStock(item, quantity);
  expect(result).toMatchObject({ ok: false, error: expect.stringMatching(wrong) });
  expect(desk.getData()).toEqual(before);
}

/** Adds this much of one item to a new desk and checks its low-stock mark. */
function expectLow(item: Item, quantity: number, low: boolean) {
  const desk = deskWith({ [item]: quantity });
  expect(desk.getLowStockItems().includes(item)).toBe(low);
}

describe("R11: The 5 items", () => {
  it("R11-a: a new desk has the 5 items at 0", () => {
    expect(createRationDesk().getStock()).toEqual(NOTHING);
  });

  it("R11-b: data saved without stock opens with 0 stock", () => {
    const family = {
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Korangi",
      members: 5,
      income: 30000,
      status: "eligible",
    };
    const desk = createRationDesk({ families: [family] });
    expect(desk.getStock()).toEqual(NOTHING);
    expect(desk.getFamily(family.cnic)).toEqual(family);
  });

  it("R11-c: stock is kept when the desk is opened again", () => {
    const desk = deskWith({ flour: 100 });
    expect(reopen(desk).getStock().flour).toBe(100);
  });

  it("R11-d: two desks do not share stock", () => {
    const first = createRationDesk();
    const second = createRationDesk();
    first.addStock("flour", 100);
    expect(first.getStock().flour).toBe(100);
    expect(second.getStock().flour).toBe(0);
  });
});

describe("R12: Adding stock", () => {
  it("R12-a: adding 1 is accepted", () => {
    expect(deskWith({ flour: 1 }).getStock().flour).toBe(1);
  });

  it("R12-b: adding 0 is refused", () => {
    expectRefused(createRationDesk(), "flour", 0, /quantity/i);
  });

  it("R12-c: adding -1 is refused", () => {
    expectRefused(createRationDesk(), "flour", -1, /quantity/i);
  });

  it("R12-d: adding 2.5 is refused", () => {
    expectRefused(createRationDesk(), "flour", 2.5, /quantity/i);
  });

  it("R12-e: a missing quantity is refused", () => {
    // The screen passes an empty box on as "not a number".
    expectRefused(createRationDesk(), "flour", NaN, /quantity/i);
  });

  it("R12-f: added stock is summed for that item only", () => {
    const desk = deskWith({ flour: 100 });
    expect(desk.addStock("flour", 50)).toEqual({ ok: true });
    expect(desk.getStock()).toEqual({ ...NOTHING, flour: 150 });
  });

  it("R12-g: all 5 items can be added", () => {
    const all = { flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 };
    expect(deskWith(all).getStock()).toEqual(all);
  });

  it("R12-h: ghee is refused", () => {
    expectRefused(createRationDesk(), "ghee", 10, /item/i);
  });

  it("R12-i: Flour with a capital is refused", () => {
    expectRefused(createRationDesk(), "Flour", 10, /item/i);
  });

  it("R12-j: a wrong item and quantity names the item only", () => {
    const desk = createRationDesk();
    expectRefused(desk, "ghee", 0, /item/i);
    expect(desk.addStock("ghee", 0)).not.toMatchObject({
      error: expect.stringMatching(/quantity/i),
    });
  });
});

describe("R13: Package by family size", () => {
  it("R13-a: 1 member gets the small package", () => {
    expect(packageFor(1)).toEqual(SMALL);
  });

  it("R13-b: 3 members get the small package", () => {
    expect(packageFor(3)).toEqual(SMALL);
  });

  it("R13-c: 4 members get the small package", () => {
    expect(packageFor(4)).toEqual(SMALL);
  });

  it("R13-d: 5 members get the large package", () => {
    expect(packageFor(5)).toEqual(LARGE);
  });

  it("R13-e: 6 members get the large package", () => {
    expect(packageFor(6)).toEqual(LARGE);
  });

  it("R13-f: 20 members get the large package", () => {
    expect(packageFor(20)).toEqual(LARGE);
  });
});

describe("R14: Low stock warning", () => {
  it("R14-a: flour 99 is low", () => {
    expectLow("flour", 99, true);
  });

  it("R14-b: flour 100 is not low", () => {
    expectLow("flour", 100, false);
  });

  it("R14-c: flour 101 is not low", () => {
    expectLow("flour", 101, false);
  });

  it("R14-d: rice 49 is low", () => {
    expectLow("rice", 49, true);
  });

  it("R14-e: rice 50 is not low", () => {
    expectLow("rice", 50, false);
  });

  it("R14-f: rice 51 is not low", () => {
    expectLow("rice", 51, false);
  });

  it("R14-g: sugar 19 is low", () => {
    expectLow("sugar", 19, true);
  });

  it("R14-h: sugar 20 is not low", () => {
    expectLow("sugar", 20, false);
  });

  it("R14-i: sugar 21 is not low", () => {
    expectLow("sugar", 21, false);
  });

  it("R14-j: oil 19 is low", () => {
    expectLow("oil", 19, true);
  });

  it("R14-k: oil 20 is not low", () => {
    expectLow("oil", 20, false);
  });

  it("R14-l: oil 21 is not low", () => {
    expectLow("oil", 21, false);
  });

  it("R14-m: daal 19 is low", () => {
    expectLow("daal", 19, true);
  });

  it("R14-n: daal 20 is not low", () => {
    expectLow("daal", 20, false);
  });

  it("R14-o: daal 21 is not low", () => {
    expectLow("daal", 21, false);
  });

  it("R14-p: a new desk has all 5 items low, in order", () => {
    expect(createRationDesk().getLowStockItems()).toEqual([...ITEMS]);
  });

  it("R14-q: adding stock removes the warning", () => {
    const desk = deskWith({ flour: 99 });
    expect(desk.getLowStockItems()).toContain("flour");
    desk.addStock("flour", 1);
    expect(desk.getLowStockItems()).not.toContain("flour");
  });
});

describe("R15: Never below 0", () => {
  it("R15-a: adding -9 to 10 is refused", () => {
    const desk = deskWith({ flour: 10 });
    expectRefused(desk, "flour", -9, /quantity/i);
    expect(desk.getStock().flour).toBe(10);
  });

  it("R15-b: adding -10 to 10 is refused", () => {
    const desk = deskWith({ flour: 10 });
    expectRefused(desk, "flour", -10, /quantity/i);
    expect(desk.getStock().flour).toBe(10);
  });

  it("R15-c: adding -11 to 10 is refused", () => {
    const desk = deskWith({ flour: 10 });
    expectRefused(desk, "flour", -11, /quantity/i);
    expect(desk.getStock().flour).toBe(10);
  });

  it("R15-d: changing the returned stock changes nothing", () => {
    const desk = deskWith({ flour: 10 });
    const seen = desk.getStock();
    seen.flour = -1;
    expect(desk.getStock().flour).toBe(10);
  });
});
