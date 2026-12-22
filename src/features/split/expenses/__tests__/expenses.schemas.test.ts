import { expenseFormSchema } from "@/features/split/expenses/expenses.schemas";

const values = {
  title: " Dinner ",
  note: " Shared ",
  amount: "3600.25",
  currency: "INR",
  date: "2028-02-29",
};
it("keeps the local calendar day and trims reviewed text", () => {
  expect(expenseFormSchema.parse(values)).toEqual({ ...values, title: "Dinner", note: "Shared" });
});
it.each(["", "0", "-1", "1.234", "1e3", "1000000000.01"])(
  "rejects an invalid total of %s",
  (amount) => {
    expect(expenseFormSchema.safeParse({ ...values, amount }).success).toBe(false);
  },
);
it("checks the amount against its currency", () => {
  expect(expenseFormSchema.safeParse({ ...values, currency: "JPY" }).success).toBe(false);
  expect(expenseFormSchema.safeParse({ ...values, amount: "1.234", currency: "KWD" }).success).toBe(
    true,
  );
});
it("requires a description and a real date", () => {
  expect(expenseFormSchema.safeParse({ ...values, title: "  " }).success).toBe(false);
  expect(expenseFormSchema.safeParse({ ...values, date: "2026-02-29" }).success).toBe(false);
});
