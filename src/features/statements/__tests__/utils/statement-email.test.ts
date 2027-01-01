import { bankInitials, statementCardName } from "@/features/statements/utils/statement-email";

it.each([
  ["Your Axis Bank My Zone Credit Card Statement ending XX11 - November 2026", "Axis Bank My Zone"],
  ["Your Flipkart SBI Card Monthly Statement -Dec 2026", "Flipkart SBI Card"],
  ["RBL Bank Cookies Credit Card E-statement dated 17-12-2026", "RBL Bank Cookies"],
  ["Your IndusInd Bank Credit Card statement for period 14-Nov-26", "IndusInd Bank"],
  ["Fwd: Your Axis Bank Neo Credit Card Statement", "Axis Bank Neo"],
])("shortens %p", (subject, name) => {
  expect(statementCardName(subject)).toBe(name);
});

it("keeps a subject it can't shorten", () => {
  expect(statementCardName("Statement for December")).toBe("Statement for December");
  expect(statementCardName("Card summary")).toBe("Card summary");
});

it.each([
  ["Axis Bank My Zone", "AX"],
  ["Flipkart SBI Card", "SBI"],
  ["HDFC Bank", "HDFC"],
  ["", ""],
])("finds initials for %p", (name, initials) => {
  expect(bankInitials(name)).toBe(initials);
});
