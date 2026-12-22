import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import {
  checkParticipants,
  checkPayments,
  netEffect,
} from "@/features/split/expenses/utils/payments";

const members = ["first", "second", "third"];
describe("expense contributions", () => {
  it("assigns the full total to a single payer even if they have no share", () => {
    expect(checkParticipants(["second"], members)).toBeUndefined();
    expect(checkPayments(125, "INR", { mode: "single", id: "first" }, members).payments).toEqual([
      { id: "first", paise: 125 },
    ]);
  });
  it("accepts exact multiple payments and skips non-payers", () => {
    const result = checkPayments(
      30,
      "INR",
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
      "INR",
      { mode: "multiple", amounts: { first: "1", second: "2" } },
      members,
    );
    expect(result).toMatchObject({ error: messages.mismatch, remaining, paid: 300 });
  });
  it("rejects invalid contributions and a single payment in multiple mode", () => {
    expect(
      checkPayments(
        100,
        "INR",
        { mode: "multiple", amounts: { first: "1", second: "-1" } },
        members,
      ).error,
    ).toBe(messages.invalidPayment);
    expect(
      checkPayments(100, "INR", { mode: "multiple", amounts: { first: "1", second: "" } }, members)
        .error,
    ).toBe(messages.selectMultiple);
  });
  it("uses the decimals of the currency", () => {
    const payers = { mode: "multiple", amounts: { first: "100", second: "50" } } as const;
    expect(checkPayments(150, "JPY", payers, members).remaining).toBe(0);
    expect(checkPayments(150000, "KWD", payers, members).remaining).toBe(0);
  });
  it("requires participants and rejects removed participants or payers", () => {
    expect(checkParticipants([], members)).toBe(messages.invalidParticipants);
    expect(checkParticipants(["first", "removed"], members)).toBe(messages.stale);
    expect(checkPayments(100, "INR", { mode: "single", id: "removed" }, members).error).toBe(
      messages.stale,
    );
    expect(
      checkPayments(
        100,
        "INR",
        { mode: "multiple", amounts: { first: "0.50", removed: "0.50" } },
        members,
      ).error,
    ).toBe(messages.stale);
  });
});

it("reverses the balance effect for a refund", () => {
  expect(netEffect("purchase", 360000, 120000)).toBe(240000);
  expect(netEffect("refund", 30000, 10000)).toBe(-20000);
  expect(netEffect("refund", 0, 10000)).toBe(10000);
});
