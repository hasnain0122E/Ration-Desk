import { describe, expect, it } from "vitest";
import {
  AREAS,
  createRationDesk,
  ITEMS,
  reportToCsv,
  type Area,
  type FamilyInput,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

// Spec: specs/04-Monthly-report/spec.md. All names, CNICs and phone numbers are made up.

function family(
  name: string,
  digit: number,
  area: Area,
  members: number,
  income: number,
): FamilyInput {
  const seven = String(digit).repeat(7);
  return { name, cnic: `42101-${seven}-${digit}`, phone: "03001234567", area, members, income };
}

const AMINA = family("Amina Bibi", 1, "Korangi", 4, 32000);
const BANO = family("Bano Khatoon", 2, "Malir", 5, 40000);
const DUA = family("Dua Fatima", 3, "Korangi", 4, 32000);
const RABIA = family("Rabia Bibi", 4, "Orangi", 4, 40000); // review
const NADIA = family("Nadia Khan", 5, "Lyari", 4, 60000); // not eligible
const SANA = family("Sana Bibi", 6, "Orangi", 4, 32000); // registered later

const DECEMBER = "2026-12";
const DATE = "2026-12-14";

/** Quantities in the order flour, rice, sugar, oil, daal. */
function quantities(
  flour: number,
  rice: number,
  sugar: number,
  oil: number,
  daal: number,
): Record<Item, number> {
  return { flour, rice, sugar, oil, daal };
}

const NOTHING = quantities(0, 0, 0, 0, 0);
const NO_AREAS: Record<Area, number> = {
  "Naya Nazimabad": 0,
  Orangi: 0,
  Korangi: 0,
  Lyari: 0,
  Malir: 0,
};

function register(desk: RationDesk, input: FamilyInput) {
  expect(desk.registerFamily(input)).toMatchObject({ ok: true });
}

/** A desk with these families, 100 of every item and no ration given. */
function deskWith(...families: FamilyInput[]) {
  const desk = createRationDesk();
  for (const input of families) register(desk, input);
  for (const item of ITEMS) expect(desk.addStock(item, 100)).toEqual({ ok: true });
  return desk;
}

function reportDesk() {
  return deskWith(AMINA, BANO, DUA, RABIA, NADIA);
}

function give(desk: RationDesk, input: FamilyInput, date = DATE) {
  expect(desk.distribute(input.cnic, date)).toMatchObject({ ok: true });
}

/** A report desk where Amina got ration on each of these dates. */
function aminaServedOn(...dates: string[]) {
  const desk = reportDesk();
  for (const date of dates) give(desk, AMINA, date);
  return desk;
}

/** A report desk where each of these families got ration on the 14th of December. */
function served(...families: FamilyInput[]) {
  const desk = reportDesk();
  for (const input of families) give(desk, input);
  return desk;
}

function report(desk: RationDesk, month = DECEMBER) {
  return desk.getMonthlyReport(month);
}

function cnics(...families: FamilyInput[]) {
  return families.map((input) => input.cnic);
}

/** The downloaded file, cut into its parts, each a list of lines. */
function fileParts(desk: RationDesk) {
  return reportToCsv(desk, DECEMBER)
    .trimEnd()
    .split("\r\n\r\n")
    .map((part) => part.split("\r\n"));
}

/** The line of the one family on the desk in the list of families not served. */
function missedLine(name: string) {
  return fileParts(deskWith({ ...AMINA, name }))[3][1];
}

describe("R22: Families served", () => {
  it("R22-a: no rations means 0 served", () => {
    expect(report(reportDesk()).familiesServed).toBe(0);
  });

  it("R22-b: one ration means 1 served", () => {
    expect(report(served(AMINA)).familiesServed).toBe(1);
  });

  it("R22-c: two rations mean 2 served", () => {
    expect(report(served(AMINA, BANO)).familiesServed).toBe(2);
  });

  it("R22-d: 30 November is not counted", () => {
    expect(report(aminaServedOn("2026-11-30")).familiesServed).toBe(0);
  });

  it("R22-e: 1 December is counted", () => {
    expect(report(aminaServedOn("2026-12-01")).familiesServed).toBe(1);
  });

  it("R22-f: 31 December is counted", () => {
    expect(report(aminaServedOn("2026-12-31")).familiesServed).toBe(1);
  });

  it("R22-g: 1 January is not counted", () => {
    expect(report(aminaServedOn("2027-01-01")).familiesServed).toBe(0);
  });

  it("R22-h: two months count once in December", () => {
    expect(report(aminaServedOn("2026-11-14", DATE)).familiesServed).toBe(1);
  });

  it("R22-i: the same month next year counts 0", () => {
    expect(report(aminaServedOn(DATE), "2027-12").familiesServed).toBe(0);
  });

  it("R22-j: a refused family is not counted", () => {
    const desk = reportDesk();
    expect(desk.distribute(RABIA.cnic, DATE)).toMatchObject({ ok: false });
    expect(report(desk).familiesServed).toBe(0);
  });

  it("R22-k: a part of a month counts nothing", () => {
    expect(report(aminaServedOn(DATE), "2026-1").familiesServed).toBe(0);
  });

  it("R22-l: the report is the same after reopening", () => {
    const saved = JSON.stringify(aminaServedOn(DATE).getData());
    expect(report(createRationDesk(JSON.parse(saved))).familiesServed).toBe(1);
  });

  it("R22-m: the report changes nothing", () => {
    const desk = aminaServedOn(DATE);
    const before = desk.getData();
    report(desk);
    expect(desk.getData()).toEqual(before);
  });
});

describe("R23: By area", () => {
  it("R23-a: all 5 areas show 0", () => {
    expect(report(reportDesk()).byArea).toEqual(NO_AREAS);
  });

  it("R23-b: one family shows in Korangi", () => {
    expect(report(served(AMINA)).byArea).toEqual({ ...NO_AREAS, Korangi: 1 });
  });

  it("R23-c: three families are split by area", () => {
    const { byArea } = report(served(AMINA, BANO, DUA));
    expect(byArea).toEqual({ ...NO_AREAS, Korangi: 2, Malir: 1 });
  });

  it("R23-d: only the December area is counted", () => {
    const desk = aminaServedOn("2026-11-30");
    give(desk, BANO, "2026-12-01");
    expect(report(desk).byArea).toEqual({ ...NO_AREAS, Malir: 1 });
  });
});

describe("R24: Items used", () => {
  it("R24-a: nothing used shows 0", () => {
    expect(report(reportDesk()).stockUsed).toEqual(NOTHING);
  });

  it("R24-b: a small package is counted", () => {
    expect(report(served(AMINA)).stockUsed).toEqual(quantities(10, 5, 2, 2, 2));
  });

  it("R24-c: a large package is counted", () => {
    expect(report(served(BANO)).stockUsed).toEqual(quantities(20, 10, 4, 4, 4));
  });

  it("R24-d: three packages are added up", () => {
    const { stockUsed } = report(served(AMINA, BANO, DUA));
    expect(stockUsed).toEqual(quantities(40, 20, 8, 8, 8));
  });

  it("R24-e: only December rations are added up", () => {
    const desk = aminaServedOn("2026-11-30");
    give(desk, BANO, "2026-12-01");
    give(desk, DUA, "2026-12-31");
    expect(report(desk).stockUsed).toEqual(quantities(30, 15, 6, 6, 6));
  });

  it("R24-f: added stock is not counted as used", () => {
    const desk = reportDesk();
    expect(desk.addStock("flour", 50)).toEqual({ ok: true });
    expect(report(desk).stockUsed).toEqual(NOTHING);
  });
});

describe("R25: Eligible families not served", () => {
  it("R25-a: all eligible families are listed in order", () => {
    expect(report(reportDesk()).notServed).toEqual(cnics(AMINA, BANO, DUA));
  });

  it("R25-b: a served family is left out", () => {
    expect(report(served(AMINA)).notServed).toEqual(cnics(BANO, DUA));
  });

  it("R25-c: all served gives an empty list", () => {
    expect(report(served(AMINA, BANO, DUA)).notServed).toEqual([]);
  });

  it("R25-d: review and not eligible are never listed", () => {
    expect(report(deskWith(RABIA, NADIA)).notServed).toEqual([]);
  });

  it("R25-e: served on 30 November is still listed", () => {
    expect(report(aminaServedOn("2026-11-30")).notServed).toContain(AMINA.cnic);
  });

  it("R25-f: served on 1 December is left out", () => {
    expect(report(aminaServedOn("2026-12-01")).notServed).not.toContain(AMINA.cnic);
  });

  it("R25-g: served on 31 December is left out", () => {
    expect(report(aminaServedOn("2026-12-31")).notServed).not.toContain(AMINA.cnic);
  });

  it("R25-h: served on 1 January is still listed", () => {
    expect(report(aminaServedOn("2027-01-01")).notServed).toContain(AMINA.cnic);
  });

  it("R25-i: a newly registered family is listed", () => {
    const desk = served(AMINA, BANO, DUA);
    register(desk, SANA);
    expect(report(desk).notServed).toEqual(cnics(SANA));
  });

  it("R25-j: no families gives an empty list", () => {
    expect(report(createRationDesk()).notServed).toEqual([]);
  });
});

describe("R26: Download", () => {
  it("R26-a: the file starts with month and served", () => {
    const file = reportToCsv(served(AMINA), DECEMBER);
    expect(file.startsWith("Monthly report,2026-12\r\nFamilies served,1\r\n")).toBe(true);
  });

  it("R26-b: the file has all 5 areas", () => {
    const lines = fileParts(served(AMINA))[1];
    expect(lines).toEqual([
      "Area,Families served",
      ...AREAS.map((area) => `${area},${area === "Korangi" ? 1 : 0}`),
    ]);
  });

  it("R26-c: the file has all 5 items with units", () => {
    expect(fileParts(served(AMINA))[2]).toEqual([
      "Item,Used,Unit",
      "Flour,10,kg",
      "Rice,5,kg",
      "Sugar,2,kg",
      "Oil,2,litres",
      "Daal,2,kg",
    ]);
  });

  it("R26-d: the file lists missed families", () => {
    expect(fileParts(served(AMINA))[3]).toEqual([
      "Name of family not served,CNIC,Area",
      "Bano Khatoon,42101-*******-2,Malir",
      "Dua Fatima,42101-*******-3,Korangi",
    ]);
  });

  it("R26-e: the file has no full CNIC", () => {
    expect(reportToCsv(reportDesk(), DECEMBER)).not.toMatch(/\d{5}-\d{7}-\d/);
  });

  it("R26-f: an empty desk gives a file of zeros", () => {
    const [summary, areas, items, missed] = fileParts(createRationDesk());
    expect(summary).toEqual(["Monthly report,2026-12", "Families served,0"]);
    expect(areas.slice(1)).toEqual(AREAS.map((area) => `${area},0`));
    expect(items.slice(1).map((line) => line.split(",")[1])).toEqual(["0", "0", "0", "0", "0"]);
    expect(missed).toEqual(["Name of family not served,CNIC,Area"]);
  });

  it("R26-g: a comma stays in one column", () => {
    expect(missedLine("Amina, Bibi")).toBe('"Amina, Bibi",42101-*******-1,Korangi');
  });

  it("R26-h: quote marks are kept", () => {
    expect(missedLine('Amina "Ammi" Bibi')).toBe('"Amina ""Ammi"" Bibi",42101-*******-1,Korangi');
  });

  it("R26-i: a formula is kept as text", () => {
    expect(missedLine("=1+1")).toBe("'=1+1,42101-*******-1,Korangi");
  });
});
