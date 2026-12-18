import { findMaskedLastFour } from "@/features/statements/parsing/statement-summary";

describe("findMaskedLastFour", () => {
  it.each([
    ["0370987*****6187", "6187"],
    ["Card No: 4375 XXXX XXXX 1234 Name", "1234"],
    ["5241-xxxx-xxxx-9012", "9012"],
  ])("reads %p", (text, lastFour) => {
    expect(findMaskedLastFour(text)).toBe(lastFour);
  });

  it("ignores numbers that are not masked card numbers", () => {
    expect(findMaskedLastFour("Customer ID 966732276 1234")).toBeNull();
    expect(findMaskedLastFour("Call 1860 419 5555")).toBeNull();
  });
});
