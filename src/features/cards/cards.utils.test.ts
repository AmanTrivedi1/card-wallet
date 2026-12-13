import {
  daysUntil,
  detectNetwork,
  formatCardNumber,
  formatExpiry,
  formatExpiryInput,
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

  it("masks and extracts the last four", () => {
    expect(getLastFour("4111 1111 1111 1111")).toBe("1111");
    expect(maskCardNumber("1111")).toBe("•••• 1111");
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
