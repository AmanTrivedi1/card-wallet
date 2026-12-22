import { allocateRefund, refundableShares } from "@/features/split/expenses/utils/refunds";

const person = (id: string, amount: number) => ({ id, member_id: id, amount_minor: amount });
const dinner = {
  split_expense_payers: [person("a", 100)],
  split_expense_shares: [person("a", 34), person("b", 33), person("c", 33)],
};
const everyone = ["a", "b", "c"];

it("divides a refund by the original shares", () => {
  const shares = everyone.map((id) => ({ id, paise: 120000 }));
  expect(allocateRefund(30000, shares)).toEqual(everyone.map((id) => ({ id, paise: 10000 })));
});

it("never refunds more than a share, even one paisa at a time", () => {
  const refunds: { split_expense_shares: ReturnType<typeof person>[] }[] = [];
  for (let count = 0; count < 100; count += 1) {
    const remaining = refundableShares(dinner, refunds, everyone) ?? [];
    const shares = allocateRefund(1, remaining);
    expect(shares).toHaveLength(1);
    refunds.push({ split_expense_shares: shares.map(({ id, paise }) => person(id, paise)) });
  }
  expect(refundableShares(dinner, refunds, everyone)).toEqual([]);
});

it("stays exact at the largest expense amount", () => {
  const shares = [
    { id: "a", paise: 33_333_333_334 },
    { id: "b", paise: 33_333_333_333 },
    { id: "c", paise: 33_333_333_333 },
  ];
  expect(allocateRefund(100_000_000_000, shares)).toEqual(shares);
  const part = allocateRefund(99_999_999_999, shares);
  expect(part.reduce((sum, share) => sum + share.paise, 0)).toBe(99_999_999_999);
});

it("rejects a refund above what is left, or when someone has left", () => {
  expect(allocateRefund(101, refundableShares(dinner, [], everyone) ?? [])).toEqual([]);
  expect(refundableShares(dinner, [], ["a", "b"])).toBeNull();
});
