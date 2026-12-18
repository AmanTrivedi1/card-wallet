import { getBinPrefill } from "@/features/cards/utils/bin-prefill";

describe("BIN prefill", () => {
  const currentValues = { issuerName: "", cardName: "", cardType: "credit" as const };
  const binInfo = {
    issuerName: "Example Bank",
    cardType: "debit" as const,
    cardLevel: "Platinum",
    network: "visa" as const,
    country: "US",
  };

  it("fills empty untouched fields and maps card level to card name", () => {
    expect(getBinPrefill(binInfo, currentValues, {})).toEqual({
      issuerName: "Example Bank",
      cardName: "Platinum",
      cardType: "debit",
    });
  });

  it("does not overwrite a field the user edited", () => {
    expect(
      getBinPrefill(
        binInfo,
        { issuerName: "My Bank", cardName: "Gold", cardType: "credit" },
        {
          issuerName: true,
          cardName: true,
          cardType: true,
        },
      ),
    ).toEqual({});
  });

  it("ignores null BIN values", () => {
    expect(
      getBinPrefill(
        { ...binInfo, issuerName: null, cardLevel: null, cardType: null },
        currentValues,
        {},
      ),
    ).toEqual({});
  });

  it("preserves saved fields when editing", () => {
    expect(
      getBinPrefill(
        binInfo,
        { ...currentValues, issuerName: "My Bank", cardName: "Gold" },
        { issuerName: true, cardName: true },
      ),
    ).toEqual({ cardType: "debit" });
  });
  it("clears a stale suggestion while preserving a manually entered card name", () => {
    expect(
      getBinPrefill(
        null,
        { issuerName: "Old Bank", cardName: "My Card", cardType: "debit" },
        { cardName: true },
      ),
    ).toEqual({ issuerName: "", cardType: "credit" });
  });
});
