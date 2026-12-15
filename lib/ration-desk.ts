/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getReviewFamilies(): Family[]; // families waiting for a supervisor, in the order they were registered
  approveFamily(cnic: string): Result; // review becomes eligible
  declineFamily(cnic: string): Result; // review becomes not_eligible
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return `${cnic.slice(0, 6)}*******${cnic.slice(13)}`;
}

/** The package a family of this size gets. */
export function packageFor(members: number): Record<Item, number> {
  return { ...(members >= LARGE_FAMILY_FROM ? LARGE_PACKAGE : SMALL_PACKAGE) };
}

/** What getData() gives out and createRationDesk() takes back. */
type Ration = { slip: string; cnic: string; date: string; package: Record<Item, number> };
type StoredData = { families: Family[]; stock: Record<Item, number>; rations: Ration[] };

const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const PHONE_PATTERN = /^03\d{9}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_MEMBERS = 20;
const ELIGIBLE_LIMIT = 8000; // rupees per person
const REVIEW_LIMIT = 12000; // rupees per person
const NO_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
const SMALL_PACKAGE: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };
const LARGE_FAMILY_FROM = 5; // members
const LOW_STOCK_PACKAGES = 5; // an item is low below this many Large packages
// How each item is written in the downloaded report.
const ITEM_COLUMNS: Record<Item, { name: string; unit: string }> = {
  flour: { name: "Flour", unit: "kg" },
  rice: { name: "Rice", unit: "kg" },
  sugar: { name: "Sugar", unit: "kg" },
  oil: { name: "Oil", unit: "litres" },
  daal: { name: "Daal", unit: "kg" },
};
const FORMULA_START = /^[=+\-@]/;
const NEEDS_QUOTES = /[",\r\n]/;

function withoutOuterSpaces(input: FamilyInput): FamilyInput {
  return { ...input, name: input.name.trim(), cnic: input.cnic.trim(), phone: input.phone.trim() };
}

/** The message for the first wrong detail, or undefined if all are right. */
function findWrongDetail(input: FamilyInput): string | undefined {
  const { name, cnic, phone, area, members, income } = input;
  if (name === "") return "Enter the name of the head of the family.";
  if (!CNIC_PATTERN.test(cnic)) return "CNIC must look like 12345-1234567-1.";
  if (!PHONE_PATTERN.test(phone)) return "Phone must be 11 digits and start with 03.";
  if (!(AREAS as readonly string[]).includes(area)) return "Choose an area from the list.";
  if (!Number.isInteger(members) || members < 1 || members > MAX_MEMBERS) {
    return "Family members must be a whole number from 1 to 20.";
  }
  if (!Number.isInteger(income) || income < 0) {
    return "Income must be a whole number of rupees, 0 or more.";
  }
  return undefined;
}

// Multiplies instead of dividing, so nothing is rounded.
function statusFor(income: number, members: number): Status {
  if (income <= ELIGIBLE_LIMIT * members) return "eligible";
  if (income <= REVIEW_LIMIT * members) return "review";
  return "not_eligible";
}

function isItem(item: string): item is Item {
  return (ITEMS as readonly string[]).includes(item);
}

/** A date that exists, written year-month-day, like 2026-12-14. */
function isRealDate(date: string): boolean {
  if (!DATE_PATTERN.test(date)) return false;
  const time = new Date(`${date}T00:00:00Z`);
  // 29 February in a normal year would roll over to March, so compare the text back.
  return !Number.isNaN(time.getTime()) && time.toISOString().startsWith(date);
}

/** "2026-12" for any date in December 2026. */
function monthOf(date: string): string {
  return date.slice(0, 7);
}

/** Why a family with this status cannot get ration, or undefined if it can. */
function findRefusal(family: Family): string | undefined {
  if (family.status === "review") {
    return "This family is in review. A supervisor must check. No ration yet.";
  }
  if (family.status === "not_eligible") return "This family is not eligible for ration.";
  return undefined;
}

/** The wording and the new status of each supervisor decision. */
const DECISIONS = {
  approve: { verb: "approved", status: "eligible" },
  decline: { verb: "declined", status: "not_eligible" },
} as const;

/** SLIP-0001 for the first ration, counting up by 1. */
function slipNumber(count: number): string {
  return `SLIP-${String(count).padStart(4, "0")}`;
}

/** How many of these families live in each area, 0 included. */
function countByArea(families: Family[]): Record<Area, number> {
  const counts = {} as Record<Area, number>;
  for (const area of AREAS) counts[area] = families.filter((family) => family.area === area).length;
  return counts;
}

/** The packages of these rations added together. */
function totalUsed(rations: Ration[]): Record<Item, number> {
  const total = { ...NO_STOCK };
  for (const ration of rations) {
    for (const item of ITEMS) total[item] += ration.package[item];
  }
  return total;
}

/** One value of a spreadsheet file, kept as text in a single column. */
function csvValue(value: string | number): string {
  const text = String(value);
  const safe = FORMULA_START.test(text) ? `'${text}` : text;
  return NEEDS_QUOTES.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** The monthly report as the text of a CSV file, with full CNICs hidden. */
export function reportToCsv(desk: RationDesk, month: string): string {
  const report = desk.getMonthlyReport(month);
  const missed = report.notServed.map((cnic) => {
    const { name, area } = desk.getFamily(cnic)!;
    return [name, maskCnic(cnic), area];
  });
  const parts: (string | number)[][][] = [
    [
      ["Monthly report", month],
      ["Families served", report.familiesServed],
    ],
    [["Area", "Families served"], ...AREAS.map((area) => [area, report.byArea[area]])],
    [
      ["Item", "Used", "Unit"],
      ...ITEMS.map((item) => [ITEM_COLUMNS[item].name, report.stockUsed[item], ITEM_COLUMNS[item].unit]),
    ],
    [["Name of family not served", "CNIC", "Area"], ...missed],
  ];
  const lines = parts.map((rows) => rows.map((row) => row.map(csvValue).join(",")).join("\r\n"));
  return `${lines.join("\r\n\r\n")}\r\n`;
}

/** Gives a review family its new status. Any other family is refused and left as it is. */
function decide(family: Family | undefined, decision: (typeof DECISIONS)[keyof typeof DECISIONS]): Result {
  if (!family) return { ok: false, error: "This CNIC is not registered." };
  if (family.status !== "review") {
    return { ok: false, error: `Only a family in review can be ${decision.verb}.` };
  }
  family.status = decision.status;
  return { ok: true };
}

/** Data saved by an earlier feature may have no stock or rations: they start empty. */
function loadStored(saved: DeskData): StoredData {
  const copy = structuredClone(saved ?? {}) as Partial<StoredData>;
  return {
    families: copy.families ?? [],
    stock: { ...NO_STOCK, ...copy.stock },
    rations: copy.rations ?? [],
  };
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const data = loadStored(saved);
  const findFamily = (cnic: string) => data.families.find((family) => family.cnic === cnic.trim());

  return {
    registerFamily(input) {
      const details = withoutOuterSpaces(input);
      const error = findWrongDetail(details);
      if (error) return { ok: false, error };
      if (findFamily(details.cnic)) return { ok: false, error: "This CNIC is already registered." };

      const { name, cnic, phone, area, members, income } = details;
      const status = statusFor(income, members);
      data.families.push({ name, cnic, phone, area, members, income, status });
      return { ok: true, status };
    },

    getFamily(cnic) {
      const family = findFamily(cnic);
      return family && { ...family };
    },

    getData: () => structuredClone(data),

    getReviewFamilies: () =>
      data.families.filter((family) => family.status === "review").map((family) => ({ ...family })),
    approveFamily: (cnic) => decide(findFamily(cnic), DECISIONS.approve),
    declineFamily: (cnic) => decide(findFamily(cnic), DECISIONS.decline),

    addStock(item, quantity) {
      if (!isItem(item)) return { ok: false, error: "Choose an item from the list." };
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0." };
      }
      data.stock[item] += quantity;
      return { ok: true };
    },
    getStock: () => ({ ...data.stock }),
    getLowStockItems: () =>
      ITEMS.filter((item) => data.stock[item] < LOW_STOCK_PACKAGES * LARGE_PACKAGE[item]),
    distribute(cnic, date) {
      if (!isRealDate(date)) {
        return { ok: false, error: "Date must be a real date like 2026-12-14." };
      }
      const family = findFamily(cnic);
      if (!family) return { ok: false, error: "This CNIC is not registered." };
      const error = findRefusal(family);
      if (error) return { ok: false, error };
      const served = data.rations.some(
        (ration) => ration.cnic === family.cnic && monthOf(ration.date) === monthOf(date),
      );
      if (served) return { ok: false, error: "This family already got ration this month." };

      const pack = packageFor(family.members);
      const short = ITEMS.filter((item) => data.stock[item] < pack[item]);
      if (short.length > 0) return { ok: false, error: `Not enough stock: ${short.join(", ")}.` };
      for (const item of ITEMS) data.stock[item] -= pack[item];
      const slip = slipNumber(data.rations.length + 1);
      data.rations.push({ slip, cnic: family.cnic, date, package: { ...pack } });
      return { ok: true, slip, package: pack };
    },
    getMonthlyReport(month) {
      const rations = data.rations.filter((ration) => monthOf(ration.date) === month);
      const servedCnics = new Set(rations.map((ration) => ration.cnic));
      const served = data.families.filter((family) => servedCnics.has(family.cnic));
      return {
        familiesServed: servedCnics.size,
        byArea: countByArea(served),
        stockUsed: totalUsed(rations),
        notServed: data.families
          .filter((family) => family.status === "eligible" && !servedCnics.has(family.cnic))
          .map((family) => family.cnic),
      };
    },
  };
}
