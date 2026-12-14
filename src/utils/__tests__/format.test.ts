import { getFirstName, getGreeting, getInitials } from "@/utils/format";

describe("getGreeting", () => {
  it.each([
    [8, "Good morning"],
    [12, "Good afternoon"],
    [16, "Good afternoon"],
    [17, "Good evening"],
    [23, "Good evening"],
  ])("at %i:00 says %s", (hour, greeting) => {
    expect(getGreeting(new Date(2026, 11, 13, hour))).toBe(greeting);
  });
});

describe("names", () => {
  it("takes the first name", () => {
    expect(getFirstName("  Aman Sharma ")).toBe("Aman");
    expect(getFirstName("")).toBe("");
  });

  it("builds up to two initials", () => {
    expect(getInitials("aman sharma")).toBe("AS");
    expect(getInitials("Aman Kumar Sharma")).toBe("AK");
    expect(getInitials("Aman")).toBe("A");
    expect(getInitials("  ")).toBe("");
  });
});
