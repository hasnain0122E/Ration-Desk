import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type Item,
  type RationDesk,
  type Result,
} from "@/lib/ration-desk";

// Spec: specs/05-supervisor-approval/spec.md. All names, CNICs and phone numbers are made up.

const AMINA: FamilyInput = {
  name: "Amina Bibi",
  cnic: "42101-1111111-1",
  phone: "03001234567",
  area: "Korangi",
  members: 4,
  income: 32000,
}; // eligible
const RABIA: FamilyInput = {
  name: "Rabia Bibi",
  cnic: "42101-4444444-4",
  phone: "03211234567",
  area: "Orangi",
  members: 4,
  income: 40000,
}; // review
const SHAZIA: FamilyInput = {
  name: "Shazia Perveen",
  cnic: "42101-6666666-6",
  phone: "03331234567",
  area: "Lyari",
  members: 5,
  income: 50000,
}; // review
const NADIA: FamilyInput = {
  name: "Nadia Khan",
  cnic: "42101-5555555-5",
  phone: "03451234567",
  area: "Lyari",
  members: 4,
  income: 60000,
}; // not eligible

const UNKNOWN = "42101-9999999-9";
const DATE = "2026-12-14";
const DECEMBER = "2026-12";
const ONLY_REVIEW = "Only a family in review can be";

/** An approval desk: the four families in order and 100 of every item. */
function approvalDesk(families: FamilyInput[] = [AMINA, RABIA, SHAZIA, NADIA]): RationDesk {
  const desk = createRationDesk();
  for (const family of families) expect(desk.registerFamily(family).ok).toBe(true);
  for (const item of ["flour", "rice", "sugar", "oil", "daal"]) desk.addStock(item, 100);
  return desk;
}

/** Closes the desk and opens it again from its saved data. */
function reopen(desk: RationDesk): RationDesk {
  return createRationDesk(JSON.parse(JSON.stringify(desk.getData())));
}

function reviewCnics(desk: RationDesk): string[] {
  return desk.getReviewFamilies().map((family) => family.cnic);
}

function statusOf(desk: RationDesk, family: FamilyInput) {
  return desk.getFamily(family.cnic)?.status;
}

/** A family with 4 members and this income, alone on a desk. */
function singleFamily(income: number): { desk: RationDesk; cnic: string } {
  const input = { ...AMINA, income };
  return { desk: approvalDesk([input]), cnic: input.cnic };
}

function expectRefused(result: Result, text: string) {
  expect(result.ok).toBe(false);
  expect((result as { error: string }).error).toContain(text);
}

describe("R27: The review list", () => {
  it("R27-a: an approval desk lists Rabia and Shazia in order", () => {
    expect(reviewCnics(approvalDesk())).toEqual([RABIA.cnic, SHAZIA.cnic]);
  });

  it("R27-b: a listed family shows name, CNIC, area, members and income", () => {
    const [rabia] = approvalDesk().getReviewFamilies();
    expect(rabia).toMatchObject({
      name: "Rabia Bibi",
      cnic: "42101-4444444-4",
      area: "Orangi",
      members: 4,
      income: 40000,
    });
  });

  it("R27-c: a desk with only Amina and Nadia has an empty list", () => {
    expect(approvalDesk([AMINA, NADIA]).getReviewFamilies()).toEqual([]);
  });

  it("R27-d: a desk with no families has an empty list", () => {
    expect(createRationDesk().getReviewFamilies()).toEqual([]);
  });

  it("R27-e: the list follows the order of registration", () => {
    expect(reviewCnics(approvalDesk([SHAZIA, RABIA]))).toEqual([SHAZIA.cnic, RABIA.cnic]);
  });

  it("R27-f: 8,001 per person is in the list", () => {
    const { desk, cnic } = singleFamily(32004);
    expect(reviewCnics(desk)).toEqual([cnic]);
  });

  it("R27-g: 12,000 per person is in the list", () => {
    const { desk, cnic } = singleFamily(48000);
    expect(reviewCnics(desk)).toEqual([cnic]);
  });

  it("R27-h: 8,000 and 12,001 per person are not in the list", () => {
    expect(singleFamily(32000).desk.getReviewFamilies()).toEqual([]);
    expect(singleFamily(48004).desk.getReviewFamilies()).toEqual([]);
  });

  it("R27-i: asking for the list changes nothing", () => {
    const desk = approvalDesk();
    const before = desk.getData();
    desk.getReviewFamilies();
    expect(desk.getData()).toEqual(before);
  });

  it("R27-j: changing a listed family does not change the desk", () => {
    const desk = approvalDesk();
    desk.getReviewFamilies()[0].status = "eligible";
    expect(statusOf(desk, RABIA)).toBe("review");
    expect(reviewCnics(desk)).toEqual([RABIA.cnic, SHAZIA.cnic]);
  });

  // The screen part of R27-k is checked by hand.
  it("R27-k: the CNIC of a listed family is hidden as 42101-*******-4", () => {
    const [rabia] = approvalDesk().getReviewFamilies();
    expect(maskCnic(rabia.cnic)).toBe("42101-*******-4");
  });
});

describe("R28: Approve", () => {
  it("R28-a: approving Rabia makes her eligible", () => {
    const desk = approvalDesk();
    expect(desk.approveFamily(RABIA.cnic)).toEqual({ ok: true });
    expect(statusOf(desk, RABIA)).toBe("eligible");
  });

  it("R28-b: before approval ration is refused, after approval it is given", () => {
    const desk = approvalDesk();
    expect(desk.distribute(RABIA.cnic, DATE).ok).toBe(false);
    desk.approveFamily(RABIA.cnic);
    expect(desk.distribute(RABIA.cnic, DATE).ok).toBe(true);
  });

  it("R28-c: an approved family leaves the review list", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    expect(reviewCnics(desk)).toEqual([SHAZIA.cnic]);
  });

  it("R28-d: approving Rabia leaves the other families as they were", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    expect(statusOf(desk, SHAZIA)).toBe("review");
    expect(statusOf(desk, AMINA)).toBe("eligible");
    expect(statusOf(desk, NADIA)).toBe("not_eligible");
  });

  it("R28-e: approving changes only the status", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    expect(desk.getFamily(RABIA.cnic)).toEqual({ ...RABIA, status: "eligible" });
  });

  it("R28-f: an approved family with no ration is on the report's missed list", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    expect(desk.getMonthlyReport(DECEMBER).notServed).toEqual([AMINA.cnic, RABIA.cnic]);
  });

  it("R28-g: an approved family that got ration is counted in the report", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    desk.distribute(RABIA.cnic, DATE);
    const report = desk.getMonthlyReport(DECEMBER);
    expect(report.familiesServed).toBe(1);
    expect(report.byArea.Orangi).toBe(1);
  });

  it("R28-h: spaces around the CNIC are ignored", () => {
    const desk = approvalDesk();
    expect(desk.approveFamily(` ${RABIA.cnic} `).ok).toBe(true);
    expect(statusOf(desk, RABIA)).toBe("eligible");
  });

  it("R28-i: 8,001 per person can be approved", () => {
    const { desk, cnic } = singleFamily(32004);
    expect(desk.approveFamily(cnic).ok).toBe(true);
    expect(desk.getFamily(cnic)?.status).toBe("eligible");
  });

  it("R28-j: 12,000 per person can be approved", () => {
    const { desk, cnic } = singleFamily(48000);
    expect(desk.approveFamily(cnic).ok).toBe(true);
    expect(desk.getFamily(cnic)?.status).toBe("eligible");
  });

  it("R28-k: ration for an approved family of 4 takes 10, 5, 2, 2, 2 from the stock", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    desk.distribute(RABIA.cnic, DATE);
    const expected: Record<Item, number> = { flour: 90, rice: 95, sugar: 98, oil: 98, daal: 98 };
    expect(desk.getStock()).toEqual(expected);
  });
});

describe("R29: Decline", () => {
  it("R29-a: declining Rabia makes her not eligible", () => {
    const desk = approvalDesk();
    expect(desk.declineFamily(RABIA.cnic)).toEqual({ ok: true });
    expect(statusOf(desk, RABIA)).toBe("not_eligible");
  });

  it("R29-b: a declined family is refused ration and no slip is made", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    const result = desk.distribute(RABIA.cnic, DATE);
    expectRefused(result, "This family is not eligible for ration.");
    expect((desk.getData() as { rations: unknown[] }).rations).toEqual([]);
  });

  it("R29-c: a declined family leaves the review list", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    expect(reviewCnics(desk)).toEqual([SHAZIA.cnic]);
  });

  it("R29-d: declining Rabia leaves the other families as they were", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    expect(statusOf(desk, SHAZIA)).toBe("review");
    expect(statusOf(desk, AMINA)).toBe("eligible");
    expect(statusOf(desk, NADIA)).toBe("not_eligible");
  });

  it("R29-e: declining changes only the status", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    expect(desk.getFamily(RABIA.cnic)).toEqual({ ...RABIA, status: "not_eligible" });
  });

  it("R29-f: a declined family is not on the report's missed list", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    expect(desk.getMonthlyReport(DECEMBER).notServed).toEqual([AMINA.cnic]);
  });

  it("R29-g: a declined family cannot be registered again with a lower income", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    expect(desk.registerFamily({ ...RABIA, income: 1000 }).ok).toBe(false);
    expect(statusOf(desk, RABIA)).toBe("not_eligible");
  });

  it("R29-h: spaces around the CNIC are ignored", () => {
    const desk = approvalDesk();
    expect(desk.declineFamily(` ${RABIA.cnic} `).ok).toBe(true);
    expect(statusOf(desk, RABIA)).toBe("not_eligible");
  });

  it("R29-i: ration refused to a declined family leaves the stock as it was", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    const stock = desk.getStock();
    desk.distribute(RABIA.cnic, DATE);
    expect(desk.getStock()).toEqual(stock);
  });
});

describe("R30: Only a review family", () => {
  it("R30-a: approving an eligible family is refused", () => {
    const desk = approvalDesk();
    expectRefused(desk.approveFamily(AMINA.cnic), `${ONLY_REVIEW} approved`);
    expect(statusOf(desk, AMINA)).toBe("eligible");
  });

  it("R30-b: declining an eligible family is refused and she still gets ration", () => {
    const desk = approvalDesk();
    expectRefused(desk.declineFamily(AMINA.cnic), `${ONLY_REVIEW} declined`);
    expect(statusOf(desk, AMINA)).toBe("eligible");
    expect(desk.distribute(AMINA.cnic, DATE).ok).toBe(true);
  });

  it("R30-c: approving a not eligible family is refused", () => {
    const desk = approvalDesk();
    expect(desk.approveFamily(NADIA.cnic).ok).toBe(false);
    expect(statusOf(desk, NADIA)).toBe("not_eligible");
  });

  it("R30-d: declining a not eligible family is refused", () => {
    const desk = approvalDesk();
    expect(desk.declineFamily(NADIA.cnic).ok).toBe(false);
    expect(statusOf(desk, NADIA)).toBe("not_eligible");
  });

  it("R30-e: approving an unknown CNIC is refused and adds no family", () => {
    const desk = approvalDesk();
    expectRefused(desk.approveFamily(UNKNOWN), "This CNIC is not registered.");
    expect(desk.getFamily(UNKNOWN)).toBeUndefined();
    expect((desk.getData() as { families: unknown[] }).families).toHaveLength(4);
  });

  it("R30-f: declining an unknown CNIC is refused and adds no family", () => {
    const desk = approvalDesk();
    expectRefused(desk.declineFamily(UNKNOWN), "This CNIC is not registered.");
    expect(desk.getFamily(UNKNOWN)).toBeUndefined();
    expect((desk.getData() as { families: unknown[] }).families).toHaveLength(4);
  });

  it("R30-g: approving twice is refused the second time", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    expect(desk.approveFamily(RABIA.cnic).ok).toBe(false);
    expect(statusOf(desk, RABIA)).toBe("eligible");
  });

  it("R30-h: declining twice is refused the second time", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    expect(desk.declineFamily(RABIA.cnic).ok).toBe(false);
    expect(statusOf(desk, RABIA)).toBe("not_eligible");
  });

  it("R30-i: declining an approved family is refused", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    expect(desk.declineFamily(RABIA.cnic).ok).toBe(false);
    expect(statusOf(desk, RABIA)).toBe("eligible");
  });

  it("R30-j: approving a declined family is refused", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    expect(desk.approveFamily(RABIA.cnic).ok).toBe(false);
    expect(statusOf(desk, RABIA)).toBe("not_eligible");
  });

  it("R30-k: 8,000 per person cannot be approved and 12,001 cannot be declined", () => {
    const eligible = singleFamily(32000);
    expect(eligible.desk.approveFamily(eligible.cnic).ok).toBe(false);
    const notEligible = singleFamily(48004);
    expect(notEligible.desk.declineFamily(notEligible.cnic).ok).toBe(false);
  });

  it("R30-l: an empty CNIC is refused as not registered", () => {
    const desk = approvalDesk();
    expectRefused(desk.approveFamily(""), "This CNIC is not registered.");
    expectRefused(desk.declineFamily(""), "This CNIC is not registered.");
  });

  it("R30-m: a refused action leaves the saved data exactly as before", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    const before = desk.getData();
    desk.approveFamily(RABIA.cnic);
    desk.declineFamily(RABIA.cnic);
    desk.approveFamily(AMINA.cnic);
    desk.declineFamily(NADIA.cnic);
    desk.approveFamily(UNKNOWN);
    desk.declineFamily("");
    expect(desk.getData()).toEqual(before);
  });

  it("R30-n: the refusal message has no full CNIC", () => {
    const desk = approvalDesk();
    for (const result of [desk.approveFamily(AMINA.cnic), desk.declineFamily(NADIA.cnic)]) {
      expect((result as { error: string }).error).not.toContain(AMINA.cnic);
      expect((result as { error: string }).error).not.toContain(NADIA.cnic);
    }
    expect((desk.approveFamily(UNKNOWN) as { error: string }).error).not.toContain(UNKNOWN);
  });
});

describe("R31: Decisions are kept", () => {
  it("R31-a: an approval stays and ration can be given after reopening", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    const reopened = reopen(desk);
    expect(statusOf(reopened, RABIA)).toBe("eligible");
    expect(reopened.distribute(RABIA.cnic, DATE).ok).toBe(true);
  });

  it("R31-b: a decline stays and ration is refused after reopening", () => {
    const desk = approvalDesk();
    desk.declineFamily(RABIA.cnic);
    const reopened = reopen(desk);
    expect(statusOf(reopened, RABIA)).toBe("not_eligible");
    expect(reopened.distribute(RABIA.cnic, DATE).ok).toBe(false);
  });

  it("R31-c: after an approval and reopening, only Shazia is in the list", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    expect(reviewCnics(reopen(desk))).toEqual([SHAZIA.cnic]);
  });

  it("R31-d: with no decision, the list is the same after reopening", () => {
    expect(reviewCnics(reopen(approvalDesk()))).toEqual([RABIA.cnic, SHAZIA.cnic]);
  });

  it("R31-e: after reopening, approving again is refused", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    expect(reopen(desk).approveFamily(RABIA.cnic).ok).toBe(false);
  });

  it("R31-f: a desk saved before this feature can approve its review family", () => {
    const saved = {
      families: [{ ...RABIA, status: "review" }],
      stock: { flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 },
      rations: [],
    };
    const desk = createRationDesk(saved);
    expect(desk.approveFamily(RABIA.cnic).ok).toBe(true);
    expect(desk.getFamily(RABIA.cnic)?.status).toBe("eligible");
  });

  it("R31-g: after an approval and reopening, Rabia is on the missed list", () => {
    const desk = approvalDesk();
    desk.approveFamily(RABIA.cnic);
    expect(reopen(desk).getMonthlyReport(DECEMBER).notServed).toContain(RABIA.cnic);
  });
});
