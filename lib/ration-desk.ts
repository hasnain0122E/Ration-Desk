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
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return `${cnic.slice(0, 6)}*******${cnic.slice(13)}`;
}

/** What getData() gives out and createRationDesk() takes back. */
type StoredData = { families: Family[] };

const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const PHONE_PATTERN = /^03\d{9}$/;
const MAX_MEMBERS = 20;
const ELIGIBLE_LIMIT = 8000; // rupees per person
const REVIEW_LIMIT = 12000; // rupees per person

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

function notBuiltYet(): never {
  throw new Error("Not built yet");
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const data: StoredData = saved ? structuredClone(saved as StoredData) : { families: [] };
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

    addStock: notBuiltYet,
    getStock: notBuiltYet,
    getLowStockItems: notBuiltYet,
    distribute: notBuiltYet,
    getMonthlyReport: notBuiltYet,
  };
}
