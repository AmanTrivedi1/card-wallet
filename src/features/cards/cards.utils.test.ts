import type { PaymentCard } from "./cards.types";
import {
  daysUntil,
  detectNetwork,
  formatCardNumber,
  cleanIssuerName,
  formatCardNumberPreview,
  getCardDetailValue,
  pickNextCardColor,
  formatDayMonth,
  formatDaysUntil,
  formatMonthYear,
  getSharedReminderDays,
  getUpcomingBill,
  getUpcomingBills,
  maskCardNumberLong,
  getFormattedCardNumberMaxLength,
  keepDigits,
  formatExpiry,
  formatExpiryInput,
  formatOrdinal,
  getBinPrefill,
  getBinPrefix,
  getCvvLength,
  getLastFour,
  getNextDueDate,
  isExpired,
  isValidCardNumber,
  maskCardNumber,
  normalizeCardNumber,
  parseExpiry,
} from "./cards.utils";

describe("BIN prefix", () => {
  it("uses six digits until eight digits are available", () => {
    expect(getBinPrefix("4111 11")).toBe("411111");
    expect(getBinPrefix("4111 111")).toBe("411111");
  });

  it("uses the first eight digits when available", () => {
    expect(getBinPrefix("4111 1111 1111 1111")).toBe("41111111");
  });

  it("does not look up fewer than six digits", () => {
    expect(getBinPrefix("4111")).toBeNull();
  });
});

// Synthetic test numbers only (Luhn-valid, never real cards).
const VISA = "4111111111111111";
const MASTERCARD = "5555555555554444";
const MASTERCARD_2_SERIES = "2223003122003222";
const AMEX = "378282246310005";
const RUPAY = "6521500000000006";

describe("card numbers", () => {
  it("normalizes to digits", () => {
    expect(normalizeCardNumber("4111 1111-1111 1111")).toBe(VISA);
  });

  it.each([
    [VISA, "visa"],
    [MASTERCARD, "mastercard"],
    [MASTERCARD_2_SERIES, "mastercard"],
    [AMEX, "amex"],
    [RUPAY, "rupay"],
    ["6080010000000009", "rupay"],
    ["9999", "other"],
  ])("detects %s as %s", (number, network) => {
    expect(detectNetwork(number)).toBe(network);
  });

  it("detects the network from the first digits while typing", () => {
    expect(detectNetwork("41")).toBe("visa");
    expect(detectNetwork("6521 50")).toBe("rupay");
  });

  it("validates length and the Luhn checksum", () => {
    expect(isValidCardNumber(VISA)).toBe(true);
    expect(isValidCardNumber(RUPAY)).toBe(true);
    expect(isValidCardNumber("4111111111111112")).toBe(false); // typo
    expect(isValidCardNumber("411111")).toBe(false); // too short
  });

  it("knows the CVV length", () => {
    expect(getCvvLength(AMEX)).toBe(4);
    expect(getCvvLength(VISA)).toBe(3);
    expect(getCvvLength(RUPAY)).toBe(3);
  });

  it("formats the way each network prints it", () => {
    expect(formatCardNumber(VISA)).toBe("4111 1111 1111 1111");
    expect(formatCardNumber(AMEX)).toBe("3782 822463 10005");
    expect(formatCardNumber("41111")).toBe("4111 1");
  });

  it("keeps only digits", () => {
    expect(keepDigits(" 12-3a ")).toBe("123");
  });

  it("allows the longest number plus its spaces in the input", () => {
    expect(getFormattedCardNumberMaxLength(VISA)).toBe(22); // up to 19 digits + 3 spaces
    expect(getFormattedCardNumberMaxLength(AMEX)).toBe(17); // 15 digits + 2 spaces
    expect(getFormattedCardNumberMaxLength(RUPAY)).toBe(19); // 16 digits + 3 spaces
  });

  it("formats masked preview numbers with network grouping", () => {
    expect(formatCardNumberPreview("")).toBe("•••• •••• •••• ••••");
    expect(formatCardNumberPreview("411111")).toBe("4111 11•• •••• ••••");
    expect(formatCardNumberPreview("4111111111111111")).toBe("4111 1111 1111 1111");
    expect(formatCardNumberPreview("378282")).toBe("3782 82•••• •••••");
    expect(formatCardNumberPreview(AMEX)).toBe("3782 822463 10005");
  });

  it("masks and extracts the last four", () => {
    expect(getLastFour("4111 1111 1111 1111")).toBe("1111");
    expect(maskCardNumber("1111")).toBe("•••• 1111");
  });
});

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

  it("preserves string fields that already have values", () => {
    expect(
      getBinPrefill(binInfo, { ...currentValues, issuerName: "My Bank", cardName: "Gold" }, {}),
    ).toEqual({ cardType: "debit" });
  });
});

describe("formatOrdinal", () => {
  it.each([
    [1, "1st"],
    [2, "2nd"],
    [3, "3rd"],
    [4, "4th"],
    [11, "11th"],
    [12, "12th"],
    [13, "13th"],
    [21, "21st"],
    [22, "22nd"],
    [23, "23rd"],
    [31, "31st"],
  ])("formats %i as %s", (day, expected) => {
    expect(formatOrdinal(day)).toBe(expected);
  });
});

describe("expiry", () => {
  it("parses MM/YY with or without the slash", () => {
    expect(parseExpiry("08/29")).toEqual({ month: 8, year: 2029 });
    expect(parseExpiry("0829")).toEqual({ month: 8, year: 2029 });
  });

  it("rejects impossible or badly formatted dates", () => {
    expect(parseExpiry("13/29")).toBeNull();
    expect(parseExpiry("00/29")).toBeNull();
    expect(parseExpiry("8/29")).toBeNull();
  });

  it("treats the card as valid through its expiry month", () => {
    const today = new Date(2026, 11, 13); // 13 Dec 2026
    expect(isExpired(12, 2026, today)).toBe(false);
    expect(isExpired(11, 2026, today)).toBe(true);
    expect(isExpired(1, 2027, today)).toBe(false);
  });

  it("formats for display and while typing", () => {
    expect(formatExpiry(8, 2029)).toBe("08/29");
    expect(formatExpiryInput("0829")).toBe("08/29");
    expect(formatExpiryInput("08")).toBe("08");
    expect(formatExpiryInput("08/2")).toBe("08/2");
  });
});

describe("due dates", () => {
  const today = new Date(2026, 11, 13); // 13 Dec 2026

  it("returns this month's date when it's still ahead", () => {
    expect(getNextDueDate(17, today)).toEqual(new Date(2026, 11, 17));
    expect(daysUntil(getNextDueDate(17, today), today)).toBe(4);
  });

  it("rolls over to next month (and year) when this month's date has passed", () => {
    expect(getNextDueDate(5, today)).toEqual(new Date(2027, 0, 5));
  });

  it("counts the due day itself as today", () => {
    expect(daysUntil(getNextDueDate(13, today), today)).toBe(0);
  });

  it("uses the last day of short months", () => {
    expect(getNextDueDate(31, new Date(2027, 1, 10))).toEqual(new Date(2027, 1, 28));
  });
});

describe("home helpers", () => {
  const today = new Date(2026, 11, 13); // 13 Dec 2026

  const card = (overrides: Partial<PaymentCard>): PaymentCard => ({
    id: "id",
    cardType: "credit",
    issuerName: "Bank",
    cardName: null,
    network: "visa",
    lastFour: "1111",
    color: "graphite",
    dueDay: null,
    reminderEnabled: false,
    reminderDaysBefore: 2,
    encryptedSecrets: { ciphertext: "", nonce: "" },
    keyVersion: 1,
    schemaVersion: 1,
    createdAt: "",
    updatedAt: "",
    ...overrides,
  });

  it("masks the full number on a card face", () => {
    expect(maskCardNumberLong("4821")).toBe("•••• •••• •••• 4821");
  });

  it("says today, tomorrow or in N days", () => {
    expect(formatDaysUntil(0)).toBe("today");
    expect(formatDaysUntil(1)).toBe("tomorrow");
    expect(formatDaysUntil(4)).toBe("in 4 days");
  });

  it("formats day and month", () => {
    expect(formatDayMonth(new Date(2026, 11, 17))).toBe("17 Dec");
  });

  it("picks the credit card due soonest", () => {
    const cards = [
      card({ id: "a", dueDay: 22 }),
      card({ id: "b", dueDay: 17 }),
      card({ id: "c", dueDay: 5 }), // rolls over to 5 Jan
    ];
    const upcoming = getUpcomingBill(cards, today);

    expect(upcoming?.card.id).toBe("b");
    expect(upcoming?.daysUntil).toBe(4);
    expect(upcoming?.dueDate).toEqual(new Date(2026, 11, 17));
  });

  it("ignores debit cards and cards without a bill day", () => {
    expect(
      getUpcomingBill([card({ dueDay: null }), card({ cardType: "debit" })], today),
    ).toBeNull();
  });
});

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

describe("bills helpers", () => {
  const today = new Date(2026, 11, 13); // Sunday 13 Dec 2026
  const card = (overrides: Partial<PaymentCard>): PaymentCard => ({
    id: "card",
    cardType: "credit",
    issuerName: "Example Bank",
    cardName: null,
    network: "visa",
    lastFour: "1111",
    color: "graphite",
    dueDay: 17,
    reminderEnabled: true,
    reminderDaysBefore: 2,
    encryptedSecrets: {} as PaymentCard["encryptedSecrets"],
    keyVersion: 1,
    schemaVersion: 1,
    createdAt: "",
    updatedAt: "",
    ...overrides,
  });

  it("lists credit card bills soonest first, skipping debit cards and cards without a day", () => {
    const bills = getUpcomingBills(
      [
        card({ id: "late", dueDay: 28 }),
        card({ id: "debit", cardType: "debit", dueDay: 14 }),
        card({ id: "none", dueDay: null }),
        card({ id: "next-month", dueDay: 5 }),
        card({ id: "soon", dueDay: 17 }),
      ],
      today,
    );
    expect(bills.map((bill) => [bill.card.id, bill.daysUntil])).toEqual([
      ["soon", 4],
      ["late", 15],
      ["next-month", 23],
    ]);
  });

  it("formats the month and year", () => {
    expect(formatMonthYear(today)).toBe("December 2026");
  });

  it("finds the shared reminder lead time", () => {
    expect(getSharedReminderDays([card({}), card({ id: "b" })])).toBe(2);
    expect(getSharedReminderDays([card({}), card({ id: "b", reminderDaysBefore: 3 })])).toBe(
      "mixed",
    );
    expect(getSharedReminderDays([card({ reminderEnabled: false })])).toBeNull();
    expect(getSharedReminderDays([])).toBeNull();
  });
});
