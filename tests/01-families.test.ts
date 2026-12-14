import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type FamilyInput, type Status } from "@/lib/ration-desk";

// Spec: specs/01-families/spec.md. All names, CNICs and phone numbers are made up.

const VALID: FamilyInput = {
  name: "Amina Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Korangi",
  members: 5,
  income: 30000,
};

/** Registers the valid family, with some details changed, on a new desk. */
function register(changes: Partial<FamilyInput> = {}) {
  const desk = createRationDesk();
  const input = { ...VALID, ...changes };
  const result = desk.registerFamily(input);
  return { desk, input, result };
}

function expectAccepted(changes: Partial<FamilyInput>, status: Status = "eligible") {
  const { desk, input, result } = register(changes);
  expect(result).toEqual({ ok: true, status });
  expect(desk.getFamily(input.cnic)).toEqual({ ...input, status });
}

/** Refused: the message names the wrong detail, and nothing is saved. */
function expectRefused(changes: Partial<FamilyInput>, detail: RegExp) {
  const desk = createRationDesk();
  const before = desk.getData();
  const result = desk.registerFamily({ ...VALID, ...changes });
  expect(result).toMatchObject({ ok: false, error: expect.stringMatching(detail) });
  expect(desk.getData()).toEqual(before);
}

/** Four members, so income per person is income divided by 4. */
function expectStatus(income: number, status: Status, members = 4) {
  expectAccepted({ members, income }, status);
}

describe("R1: Name", () => {
  it("R1-a: a valid family is saved with its name", () => {
    const { desk, result } = register();
    expect(result.ok).toBe(true);
    expect(desk.getFamily(VALID.cnic)?.name).toBe("Amina Bibi");
  });

  it("R1-b: an empty name is refused", () => {
    expectRefused({ name: "" }, /name/i);
  });

  it("R1-c: a one-character name is accepted", () => {
    expectAccepted({ name: "A" });
  });

  it("R1-d: a name of only spaces is refused", () => {
    expectRefused({ name: "   " }, /name/i);
  });

  it("R1-e: spaces around the name are removed", () => {
    const { desk, result } = register({ name: "  Amina Bibi  " });
    expect(result.ok).toBe(true);
    expect(desk.getFamily(VALID.cnic)?.name).toBe("Amina Bibi");
  });
});

describe("R2: CNIC", () => {
  it("R2-a: a correct CNIC is accepted", () => {
    expectAccepted({ cnic: "42101-1234567-1" });
  });

  it("R2-b: 4 digits first is refused", () => {
    expectRefused({ cnic: "4210-1234567-1" }, /CNIC/i);
  });

  it("R2-c: 6 digits first is refused", () => {
    expectRefused({ cnic: "421011-1234567-1" }, /CNIC/i);
  });

  it("R2-d: 6 digits in the middle is refused", () => {
    expectRefused({ cnic: "42101-123456-1" }, /CNIC/i);
  });

  it("R2-e: 8 digits in the middle is refused", () => {
    expectRefused({ cnic: "42101-12345678-1" }, /CNIC/i);
  });

  it("R2-f: no digit at the end is refused", () => {
    expectRefused({ cnic: "42101-1234567-" }, /CNIC/i);
  });

  it("R2-g: 2 digits at the end is refused", () => {
    expectRefused({ cnic: "42101-1234567-12" }, /CNIC/i);
  });

  it("R2-h: a CNIC without dashes is refused", () => {
    expectRefused({ cnic: "4210112345671" }, /CNIC/i);
  });

  it("R2-i: a CNIC with a letter is refused", () => {
    expectRefused({ cnic: "42101-12345A7-1" }, /CNIC/i);
  });

  it("R2-j: spaces around the CNIC are removed", () => {
    const { desk, result } = register({ cnic: " 42101-1234567-1 " });
    expect(result.ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")?.cnic).toBe("42101-1234567-1");
  });
});

describe("R3: Phone", () => {
  it("R3-a: an 11-digit phone is accepted", () => {
    expectAccepted({ phone: "03001234567" });
  });

  it("R3-b: a 10-digit phone is refused", () => {
    expectRefused({ phone: "0300123456" }, /phone/i);
  });

  it("R3-c: a 12-digit phone is refused", () => {
    expectRefused({ phone: "030012345678" }, /phone/i);
  });

  it("R3-d: a phone starting with 04 is refused", () => {
    expectRefused({ phone: "04001234567" }, /phone/i);
  });

  it("R3-e: a phone with a dash is refused", () => {
    expectRefused({ phone: "0300-1234567" }, /phone/i);
  });

  it("R3-f: spaces around the phone are removed", () => {
    const { desk, result } = register({ phone: " 03001234567 " });
    expect(result.ok).toBe(true);
    expect(desk.getFamily(VALID.cnic)?.phone).toBe("03001234567");
  });
});

describe("R4: Area", () => {
  it("R4-a: all five areas are accepted", () => {
    for (const area of ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"]) {
      expectAccepted({ area });
    }
  });

  it("R4-b: Clifton is refused", () => {
    expectRefused({ area: "Clifton" }, /area/i);
  });

  it("R4-c: an empty area is refused", () => {
    expectRefused({ area: "" }, /area/i);
  });

  it("R4-d: korangi with a small k is refused", () => {
    expectRefused({ area: "korangi" }, /area/i);
  });
});

describe("R5: Family members", () => {
  it("R5-a: 0 members is refused", () => {
    expectRefused({ members: 0 }, /members/i);
  });

  // 1 and 2 members with Rs 30,000 are above the eligible limit, so the status differs.
  it("R5-b: 1 member is accepted", () => {
    expectAccepted({ members: 1 }, "not_eligible");
  });

  it("R5-c: 2 members is accepted", () => {
    expectAccepted({ members: 2 }, "not_eligible");
  });

  it("R5-d: 19 members is accepted", () => {
    expectAccepted({ members: 19 });
  });

  it("R5-e: 20 members is accepted", () => {
    expectAccepted({ members: 20 });
  });

  it("R5-f: 21 members is refused", () => {
    expectRefused({ members: 21 }, /members/i);
  });

  it("R5-g: 2.5 members is refused", () => {
    expectRefused({ members: 2.5 }, /members/i);
  });
});

describe("R6: Monthly income", () => {
  it("R6-a: income -1 is refused", () => {
    expectRefused({ income: -1 }, /income/i);
  });

  it("R6-b: income 0 is eligible", () => {
    expectAccepted({ income: 0 });
  });

  it("R6-c: income 1 is eligible", () => {
    expectAccepted({ income: 1 });
  });

  it("R6-d: income 30000.50 is refused", () => {
    expectRefused({ income: 30000.5 }, /income/i);
  });
});

describe("R7: Same CNIC", () => {
  it("R7-a: the same CNIC is refused and the first family is unchanged", () => {
    const { desk } = register();
    const second = desk.registerFamily({ ...VALID, name: "Bilal Khan", phone: "03111234567" });
    expect(second).toMatchObject({ ok: false, error: expect.stringMatching(/CNIC/i) });
    expect(desk.getFamily(VALID.cnic)).toEqual({ ...VALID, status: "eligible" });
  });

  it("R7-b: a CNIC with a different last digit is accepted", () => {
    const { desk } = register();
    const second = desk.registerFamily({ ...VALID, cnic: "42101-1234567-2" });
    expect(second.ok).toBe(true);
  });

  it("R7-c: a lower income cannot replace a not eligible family", () => {
    const { desk } = register({ income: 100000 });
    const second = desk.registerFamily({ ...VALID, income: 10000 });
    expect(second.ok).toBe(false);
    expect(desk.getFamily(VALID.cnic)?.status).toBe("not_eligible");
  });

  it("R7-d: the same CNIC with spaces around it is refused", () => {
    const { desk } = register();
    const second = desk.registerFamily({ ...VALID, cnic: " 42101-1234567-1 " });
    expect(second).toMatchObject({ ok: false, error: expect.stringMatching(/CNIC/i) });
  });

  it("R7-e: a shared phone number is accepted", () => {
    const { desk } = register();
    const second = desk.registerFamily({ ...VALID, cnic: "42101-7654321-1" });
    expect(second.ok).toBe(true);
  });
});

describe("R8: Status from income per person", () => {
  it("R8-a: 7,999 per person is eligible", () => {
    expectStatus(31996, "eligible");
  });

  it("R8-b: 8,000 per person is eligible", () => {
    expectStatus(32000, "eligible");
  });

  it("R8-c: 8,001 per person is review", () => {
    expectStatus(32004, "review");
  });

  it("R8-d: 11,999 per person is review", () => {
    expectStatus(47996, "review");
  });

  it("R8-e: 12,000 per person is review", () => {
    expectStatus(48000, "review");
  });

  it("R8-f: 12,001 per person is not eligible", () => {
    expectStatus(48004, "not_eligible");
  });

  it("R8-g: 8,000.25 per person is review", () => {
    expectStatus(32001, "review");
  });

  it("R8-h: 12,000.25 per person is not eligible", () => {
    expectStatus(48001, "not_eligible");
  });

  it("R8-i: 1 member with 8,000 is eligible", () => {
    expectStatus(8000, "eligible", 1);
  });

  it("R8-j: 20 members with 12,000 each is review", () => {
    expectStatus(240000, "review", 20);
  });

  it("R8-k: review and not eligible families are saved with their status", () => {
    expectStatus(40000, "review");
    expectStatus(60000, "not_eligible");
  });

  // The screen part of R8-l is checked by hand.
  it("R8-l: changing a returned family does not change its saved status", () => {
    const { desk } = register({ members: 4, income: 40000 });
    const family = desk.getFamily(VALID.cnic)!;
    family.status = "eligible";
    expect(desk.getFamily(VALID.cnic)?.status).toBe("review");
  });
});

describe("R9: Hidden CNIC", () => {
  // The screen part of R9-a is checked by hand.
  it("R9-a: the middle of the CNIC is hidden", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R9-b: the duplicate message does not contain the CNIC", () => {
    const { desk } = register();
    const second = desk.registerFamily(VALID);
    expect(second).toMatchObject({
      ok: false,
      error: expect.not.stringContaining("42101-1234567-1"),
    });
  });
});

describe("R10: Wrong details", () => {
  it("R10-a: a wrong phone gives a message and saves nothing", () => {
    expectRefused({ phone: "12345" }, /phone/i);
  });

  it("R10-b: the corrected family is accepted", () => {
    const { desk, result } = register({ phone: "12345" });
    expect(result.ok).toBe(false);
    expect(desk.registerFamily(VALID)).toEqual({ ok: true, status: "eligible" });
  });

  it("R10-c: two wrong details save nothing", () => {
    expectRefused({ members: 0, phone: "12345" }, /\S/);
  });

  it("R10-d: the message names the phone number only", () => {
    const { result } = register({ phone: "12345", members: 0 });
    expect(result).toMatchObject({ ok: false, error: expect.stringMatching(/phone/i) });
    expect(result).toMatchObject({ error: expect.not.stringMatching(/members/i) });
  });
});
