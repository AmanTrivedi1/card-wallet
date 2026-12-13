import {
  getPasswordStrength,
  parseAuthLink,
  sanitizePhoneInput,
  toInternationalPhoneNumber,
} from "./auth.utils";

describe("sanitizePhoneInput", () => {
  it("keeps only digits", () => {
    expect(sanitizePhoneInput("98a7-6 5")).toBe("98765");
  });

  it("caps the number at 10 digits", () => {
    expect(sanitizePhoneInput("123456789012")).toBe("1234567890");
  });
});

describe("toInternationalPhoneNumber", () => {
  it("adds the country code", () => {
    expect(toInternationalPhoneNumber("9876543210")).toBe("+919876543210");
  });

  it("returns undefined for an empty number", () => {
    expect(toInternationalPhoneNumber("")).toBeUndefined();
  });
});

describe("getPasswordStrength", () => {
  it.each([
    ["", "empty", 0],
    ["abc", "weak", 0],
    ["abcdefgh", "weak", 1],
    ["abcdefg1", "fair", 2],
    ["Abcdefg1", "strong", 3],
    ["Abcdefghijk1", "strong", 4],
  ])("rates %p as %s", (password, level, score) => {
    expect(getPasswordStrength(password)).toEqual({ level, score });
  });
});

describe("parseAuthLink", () => {
  const base = "cardwallet://callback";

  it("reads a PKCE code", () => {
    expect(parseAuthLink(`${base}?code=abc`)).toEqual({ kind: "code", code: "abc" });
  });

  it("reads a token hash with a valid OTP type", () => {
    expect(parseAuthLink(`${base}?token_hash=hash&type=recovery`)).toEqual({
      kind: "tokenHash",
      tokenHash: "hash",
      type: "recovery",
    });
  });

  it("ignores a token hash with an unknown type", () => {
    expect(parseAuthLink(`${base}?token_hash=hash&type=unknown`)).toBeNull();
  });

  it("returns null when the link reports an error, in the query or the fragment", () => {
    expect(parseAuthLink(`${base}?code=abc&error=access_denied`)).toBeNull();
    expect(parseAuthLink(`${base}#error=access_denied&error_code=otp_expired`)).toBeNull();
  });

  it("returns null for a malformed URL or a link without credentials", () => {
    expect(parseAuthLink("not a url")).toBeNull();
    expect(parseAuthLink(base)).toBeNull();
  });
});
