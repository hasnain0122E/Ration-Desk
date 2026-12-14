import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  ITEMS,
  type FamilyInput,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

// Spec: specs/03-distribution-day/spec.md. All names, CNICs and phone numbers are made up.

type Stock = Record<Item, number>;

const AMINA: FamilyInput = {
  name: "Amina Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Korangi",
  members: 4,
  income: 32000,
};
const BANO: FamilyInput = {
  name: "Bano Khatoon",
  cnic: "42101-7654321-2",
  phone: "03111234567",
  area: "Malir",
  members: 5,
  income: 40000,
};

const DATE = "2026-12-14";
const UNKNOWN = "42101-7654321-2"; // not registered on a ready desk

/** Quantities in the order flour, rice, sugar, oil, daal. */
function quantities(flour: number, rice: number, sugar: number, oil: number, daal: number): Stock {
  return { flour, rice, sugar, oil, daal };
}

const PLENTY = quantities(100, 100, 100, 100, 100);
const SMALL = quantities(10, 5, 2, 2, 2);
const LARGE = quantities(20, 10, 4, 4, 4);
const NOTHING = quantities(0, 0, 0, 0, 0);

function register(desk: RationDesk, family: FamilyInput) {
  expect(desk.registerFamily(family)).toMatchObject({ ok: true });
}

/** A ready desk: one family and 100 of every item, with any changes given. */
function readyDesk(changes: Partial<FamilyInput> = {}, stock: Stock = PLENTY) {
  const desk = createRationDesk();
  register(desk, { ...AMINA, ...changes });
  for (const item of ITEMS) {
    if (stock[item] > 0) expect(desk.addStock(item, stock[item])).toEqual({ ok: true });
  }
  return desk;
}

/** What the page does: save the data as text, then open a desk from it. */
function reopen(desk: RationDesk) {
  return createRationDesk(JSON.parse(JSON.stringify(desk.getData())));
}

function expectAccepted(desk: RationDesk, cnic = AMINA.cnic, date = DATE) {
  expect(desk.distribute(cnic, date)).toMatchObject({ ok: true });
}

/** Refused: the message says why, and nothing is changed or recorded. */
function expectRefused(desk: RationDesk, reason: RegExp, cnic = AMINA.cnic, date = DATE) {
  const before = desk.getData();
  const result = desk.distribute(cnic, date);
  expect(result).toMatchObject({ ok: false, error: expect.stringMatching(reason) });
  expect(desk.getData()).toEqual(before);
}

function expectSlip(desk: RationDesk, slip: string, cnic = AMINA.cnic, date = DATE) {
  expect(desk.distribute(cnic, date)).toMatchObject({ ok: true, slip });
}

function expectPackage(changes: Partial<FamilyInput>, pack: Stock) {
  const desk = readyDesk(changes);
  expect(desk.distribute(AMINA.cnic, DATE)).toMatchObject({ ok: true, package: pack });
}

/** A family of 4 is refused when one item is one short of the small package. */
function expectShort(item: Item) {
  const desk = readyDesk({}, { ...PLENTY, [item]: SMALL[item] - 1 });
  expectRefused(desk, new RegExp(item, "i"));
}

/** A desk where ration was already given once, on the first date. */
function servedOn(date: string) {
  const desk = readyDesk();
  expectAccepted(desk, AMINA.cnic, date);
  return desk;
}

describe("R16: Only eligible families", () => {
  it("R16-a: 8000 per person gets ration", () => {
    expectAccepted(readyDesk({ income: 32000 }));
  });

  it("R16-b: 7999 per person gets ration", () => {
    expectAccepted(readyDesk({ income: 31996 }));
  });

  it("R16-c: 8001 per person is refused for review", () => {
    expectRefused(readyDesk({ income: 32004 }), /supervisor/i);
  });

  it("R16-d: 12000 per person is refused for review", () => {
    expectRefused(readyDesk({ income: 48000 }), /supervisor/i);
  });

  it("R16-e: 12001 per person is refused as not eligible", () => {
    expectRefused(readyDesk({ income: 48004 }), /not eligible/i);
  });

  it("R16-f: review is reported before low stock", () => {
    expectRefused(readyDesk({ income: 32004 }, NOTHING), /supervisor/i);
  });
});

describe("R17: Registered CNIC", () => {
  it("R17-a: an unregistered CNIC is refused", () => {
    expectRefused(readyDesk(), /not registered/i, UNKNOWN);
  });

  it("R17-b: one different digit is refused", () => {
    expectRefused(readyDesk(), /not registered/i, "42101-1234567-2");
  });

  it("R17-c: spaces around the CNIC are ignored", () => {
    expectAccepted(readyDesk(), ` ${AMINA.cnic} `);
  });

  it("R17-d: an empty CNIC is refused", () => {
    expectRefused(readyDesk(), /not registered/i, "");
  });

  it("R17-e: the refusal has no CNIC", () => {
    const result = readyDesk().distribute(UNKNOWN, DATE);
    expect(result.ok).toBe(false);
    expect(JSON.stringify(result)).not.toContain(UNKNOWN);
  });
});

describe("R18: Once a month", () => {
  it("R18-a: a second ration the same day is refused", () => {
    expectRefused(servedOn(DATE), /this month/i);
  });

  it("R18-b: the 1st and 31st of one month is refused", () => {
    expectRefused(servedOn("2026-12-01"), /this month/i, AMINA.cnic, "2026-12-31");
  });

  it("R18-c: 31 December then 1 January is accepted", () => {
    expectAccepted(servedOn("2026-12-31"), AMINA.cnic, "2027-01-01");
  });

  it("R18-d: the same month next year is accepted", () => {
    expectAccepted(servedOn(DATE), AMINA.cnic, "2027-12-14");
  });

  it("R18-e: two families on one day are accepted", () => {
    const desk = servedOn(DATE);
    register(desk, BANO);
    expectAccepted(desk, BANO.cnic);
  });

  it("R18-f: a family refused for stock can come back", () => {
    const desk = readyDesk({}, { ...PLENTY, flour: 9 });
    expectRefused(desk, /flour/i);
    desk.addStock("flour", 1);
    expectAccepted(desk);
  });

  it("R18-g: an earlier month entered later is accepted", () => {
    expectAccepted(servedOn("2027-01-05"), AMINA.cnic, "2026-12-20");
  });

  it("R18-h: 29 February 2026 is refused", () => {
    expectRefused(readyDesk(), /date/i, AMINA.cnic, "2026-02-29");
  });

  it("R18-i: 29 February 2028 is accepted", () => {
    expectAccepted(readyDesk(), AMINA.cnic, "2028-02-29");
  });

  it("R18-j: a day-month-year date is refused", () => {
    expectRefused(readyDesk(), /date/i, AMINA.cnic, "14-12-2026");
  });

  it("R18-k: day 32 is refused", () => {
    expectRefused(readyDesk(), /date/i, AMINA.cnic, "2026-12-32");
  });

  it("R18-l: the month is remembered after reopening", () => {
    expectRefused(reopen(servedOn(DATE)), /this month/i, AMINA.cnic, "2026-12-15");
  });

  it("R18-m: already served is reported before low stock", () => {
    const desk = readyDesk({}, SMALL);
    expectAccepted(desk);
    expectRefused(desk, /this month/i);
  });
});

describe("R19: Package and enough stock", () => {
  it("R19-a: 1 member gets the small package", () => {
    expectPackage({ members: 1, income: 8000 }, SMALL);
  });

  it("R19-b: 4 members get the small package", () => {
    expectPackage({}, SMALL);
  });

  it("R19-c: 5 members get the large package", () => {
    expectPackage({ members: 5, income: 40000 }, LARGE);
  });

  it("R19-d: 20 members get the large package", () => {
    expectPackage({ members: 20, income: 160000 }, LARGE);
  });

  it("R19-e: exactly a small package is enough", () => {
    const desk = readyDesk({}, SMALL);
    expectAccepted(desk);
    expect(desk.getStock()).toEqual(NOTHING);
  });

  it("R19-f: one more than a small package leaves 1", () => {
    const desk = readyDesk({}, quantities(11, 6, 3, 3, 3));
    expectAccepted(desk);
    expect(desk.getStock()).toEqual(quantities(1, 1, 1, 1, 1));
  });

  it("R19-g: flour one short is refused", () => {
    expectShort("flour");
  });

  it("R19-h: rice one short is refused", () => {
    expectShort("rice");
  });

  it("R19-i: sugar one short is refused", () => {
    expectShort("sugar");
  });

  it("R19-j: oil one short is refused", () => {
    expectShort("oil");
  });

  it("R19-k: daal one short is refused", () => {
    expectShort("daal");
  });

  it("R19-l: flour one short for a large family is refused", () => {
    const desk = readyDesk({ members: 5, income: 40000 }, { ...PLENTY, flour: 19 });
    expectRefused(desk, /flour/i);
  });

  it("R19-m: exactly a large package is enough", () => {
    const desk = readyDesk({ members: 5, income: 40000 }, LARGE);
    expectAccepted(desk);
    expect(desk.getStock()).toEqual(NOTHING);
  });

  it("R19-n: every short item is named", () => {
    const desk = readyDesk({}, { ...PLENTY, flour: 9, oil: 1 });
    expectRefused(desk, /flour/i);
    expectRefused(desk, /oil/i);
  });

  it("R19-o: empty stock is refused", () => {
    expectRefused(readyDesk({}, NOTHING), /stock/i);
  });
});

describe("R20: Stock goes down", () => {
  it("R20-a: a small package is taken from stock", () => {
    expect(servedOn(DATE).getStock()).toEqual(quantities(90, 95, 98, 98, 98));
  });

  it("R20-b: a large package is taken from stock", () => {
    const desk = readyDesk({ members: 5, income: 40000 });
    expectAccepted(desk);
    expect(desk.getStock()).toEqual(quantities(80, 90, 96, 96, 96));
  });

  it("R20-c: two rations are both taken from stock", () => {
    const desk = servedOn(DATE);
    register(desk, BANO);
    expectAccepted(desk, BANO.cnic);
    expect(desk.getStock()).toEqual(quantities(70, 85, 94, 94, 94));
  });

  it("R20-d: the lower stock is kept after reopening", () => {
    expect(reopen(servedOn(DATE)).getStock()).toEqual(quantities(90, 95, 98, 98, 98));
  });

  it("R20-e: data saved before this feature can give ration", () => {
    const family = { ...AMINA, status: "eligible" };
    const desk = createRationDesk({ families: [family], stock: PLENTY });
    expectSlip(desk, "SLIP-0001");
  });
});

describe("R21: Slip numbers", () => {
  it("R21-a: the first slip is SLIP-0001", () => {
    expectSlip(readyDesk(), "SLIP-0001");
  });

  it("R21-b: the second slip is SLIP-0002", () => {
    const desk = servedOn(DATE);
    register(desk, BANO);
    expectSlip(desk, "SLIP-0002", BANO.cnic);
  });

  it("R21-c: a refusal uses no slip number", () => {
    const desk = servedOn(DATE);
    expectRefused(desk, /not registered/i, UNKNOWN);
    register(desk, BANO);
    expectSlip(desk, "SLIP-0002", BANO.cnic);
  });

  it("R21-d: a new month continues the numbers", () => {
    expectSlip(servedOn(DATE), "SLIP-0002", AMINA.cnic, "2027-01-14");
  });

  it("R21-e: numbers continue after reopening", () => {
    const desk = servedOn(DATE);
    register(desk, BANO);
    expectSlip(reopen(desk), "SLIP-0002", BANO.cnic);
  });

  it("R21-f: two desks number separately", () => {
    expectSlip(readyDesk(), "SLIP-0001");
    expectSlip(readyDesk(), "SLIP-0001");
  });

  it("R21-g: the tenth slip is SLIP-0010", () => {
    // 100 of every item is enough for 10 small packages.
    const desk = readyDesk();
    const cnics = [AMINA.cnic];
    for (let n = 2; n <= 10; n++) {
      const cnic = `42101-10000${String(n).padStart(2, "0")}-1`;
      register(desk, { ...AMINA, cnic });
      cnics.push(cnic);
    }
    for (const cnic of cnics.slice(0, 9)) expectAccepted(desk, cnic);
    expectSlip(desk, "SLIP-0010", cnics[9]);
  });
});
