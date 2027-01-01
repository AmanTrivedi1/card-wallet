import {
  detectNetwork,
  formatCardNumber,
  formatCardNumberPreview,
  getFormattedCardNumberMaxLength,
  keepDigits,
  getBinPrefix,
  getCvvLength,
  getLastFour,
  isValidCardNumber,
  normalizeCardNumber,
} from "@/features/cards/utils/card-number";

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
    ["3530111333300000", "rupay"],
    ["3566002020360505", "rupay"],
    ["3528000700000000", "jcb"],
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

  it("extracts the last four", () => {
    expect(getLastFour("4111 1111 1111 1111")).toBe("1111");
  });
});
