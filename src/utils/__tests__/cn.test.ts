import { cn } from "@/utils/cn";

describe("cn", () => {
  it("keeps a custom font size next to a text color", () => {
    expect(cn("text-caption", "text-destructive")).toBe("text-caption text-destructive");
  });

  it("lets later classes override earlier ones in the same group", () => {
    expect(cn("px-6 pt-8", "px-7")).toBe("pt-8 px-7");
    expect(cn("font-body", "font-body-semibold")).toBe("font-body-semibold");
  });

  it("drops falsy values", () => {
    expect(cn("flex-1", false, undefined, "gap-2")).toBe("flex-1 gap-2");
  });
});

it("lets a caller replace a shared size", () => {
  expect(cn("h-button px-6", "h-touch")).toBe("px-6 h-touch");
  expect(cn("px-screen", "px-space-2xl")).toBe("px-space-2xl");
});

it("replaces one text style with another and keeps the colour", () => {
  expect(cn("type-value text-foreground", "type-amount")).toBe("text-foreground type-amount");
});
