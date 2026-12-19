import { cleanIssuerName } from "@/features/cards/utils/bin-prefill";
import {
  getCardDetailValue,
  getCardSubtitle,
  pickNextCardColor,
  getCardLabel,
  getCardTitle,
} from "@/features/cards/utils/card-format";

describe("display helpers", () => {
  it.each([
    ["SBI CARDS AND PAYMENT SERVICES LIMITED", "SBI Card"],
    ["Sbi Cards And Payment Services Limited", "SBI Card"],
    ["AXIS BANK LIMITED", "Axis Bank"],
    ["HDFC BANK LTD.", "HDFC Bank"],
    ["THE FEDERAL BANK LTD", "Federal Bank"],
    ["icici bank", "ICICI Bank"],
    ["Example Bank", "Example Bank"],
  ])("cleans %p to %p", (name, expected) => {
    expect(cleanIssuerName(name)).toBe(expected);
  });

  it("trims the card name and falls back to the card type", () => {
    expect(getCardSubtitle(" Platinum ", "credit")).toBe("Platinum · Credit");
    expect(getCardSubtitle("  ", "debit")).toBe("Debit");
    expect(getCardSubtitle(null, "credit")).toBe("Credit");
  });

  it("picks the first unused color, then cycles", () => {
    expect(pickNextCardColor([])).toBe("graphite");
    expect(pickNextCardColor(["graphite", "gold"])).toBe("jade");
    expect(pickNextCardColor(["graphite", "graphite"])).toBe("gold");
    expect(pickNextCardColor(["graphite", "gold", "jade", "navy", "plum"])).toBe("graphite");
  });

  it("returns the value each copy button copies", () => {
    const secrets = {
      number: "4111 1111 1111 1111",
      cvv: "123",
      expiryMonth: 8,
      expiryYear: 2029,
      nameOnCard: "AMAN",
    };
    expect(getCardDetailValue(secrets, "number")).toBe("4111111111111111");
    expect(getCardDetailValue(secrets, "cvv")).toBe("123");
    expect(getCardDetailValue(secrets, "expiry")).toBe("08/29");
  });
});

describe("card title and label", () => {
  it("joins the bank and card name and adds the last four digits", () => {
    const card = { issuerName: "Sample Bank", cardName: "Platinum", lastFour: "4321" };

    expect(getCardTitle(card)).toBe("Sample Bank Platinum");
    expect(getCardTitle({ ...card, cardName: null })).toBe("Sample Bank");
    expect(getCardLabel(card)).toBe("Sample Bank Platinum •• 4321");
  });
});
