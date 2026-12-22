import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import {
  checkParticipants,
  checkPayments,
  formatAmount,
  netEffect,
  parsePaise,
} from "@/features/split/expenses/utils/payments";

const members = ["first", "second", "third"];
describe("expense contributions", () => {
  it("parses rupees exactly without floating point rounding", () => {
    expect(parsePaise(" 0.29 ")).toBe(29);
    expect(parsePaise("3600.5")).toBe(360050);
    expect(parsePaise("1000000000.00")).toBe(100000000000);
  });
  it("assigns the full total to a single payer even if they have no share", () => {
    expect(checkParticipants(["second"], members)).toBeUndefined();
    expect(checkPayments(125, { mode: "single", id: "first" }, members).payments).toEqual([
      { id: "first", paise: 125 },
    ]);
  });
  it("accepts exact multiple payments and skips non-payers", () => {
    const result = checkPayments(
      30,
      { mode: "multiple", amounts: { first: "0.10", second: "0.2", third: "0" } },
      members,
    );
    expect(result.payments).toEqual([
      { id: "first", paise: 10 },
      { id: "second", paise: 20 },
    ]);
    expect(result.remaining).toBe(0);
  });
  it.each([
    [301, 1],
    [299, -1],
  ])("reports the difference for a total of %i paise", (total, remaining) => {
    const result = checkPayments(
      total,
      { mode: "multiple", amounts: { first: "1", second: "2" } },
      members,
    );
    expect(result).toMatchObject({ error: messages.mismatch, remaining, paid: 300 });
  });
  it("rejects invalid contributions and a single payment in multiple mode", () => {
    expect(
      checkPayments(100, { mode: "multiple", amounts: { first: "1", second: "-1" } }, members)
        .error,
    ).toBe(messages.invalidPayment);
    expect(
      checkPayments(100, { mode: "multiple", amounts: { first: "1", second: "" } }, members).error,
    ).toBe(messages.selectMultiple);
  });
  it("requires participants and rejects removed participants or payers", () => {
    expect(checkParticipants([], members)).toBe(messages.invalidParticipants);
    expect(checkParticipants(["first", "removed"], members)).toBe(messages.stale);
    expect(checkPayments(100, { mode: "single", id: "removed" }, members).error).toBe(
      messages.stale,
    );
    expect(
      checkPayments(100, { mode: "multiple", amounts: { first: "0.50", removed: "0.50" } }, members)
        .error,
    ).toBe(messages.stale);
  });
});

it("reverses the balance effect for a refund", () => {
  expect(netEffect("purchase", 360000, 120000)).toBe(240000);
  expect(netEffect("refund", 30000, 10000)).toBe(-20000);
  expect(netEffect("refund", 0, 10000)).toBe(10000);
});

it.each([
  [402510, "₹4,025.10"],
  [360000, "₹3,600"],
  [-5, "-₹0.05"],
])("shows %i paise as %s", (paise, text) => {
  expect(formatAmount(paise)).toBe(text);
});
