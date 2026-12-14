import {
  formatExpiry,
  formatExpiryInput,
  isExpired,
  parseExpiry,
} from "@/features/cards/utils/card-expiry";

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
