import { Button, type ButtonProps } from "@/components/ui/button";

jest.mock("lucide-react-native", () => ({}));
jest.mock("@/theme/use-theme", () => ({ useTheme: () => ({ colors: {} }) }));

const heightOf = (props: Partial<ButtonProps>) =>
  Button({ title: "Save", ...props }).props.className.match(/\bh-\S+/)?.[0];

it("follows the app's button height unless a size is chosen", () => {
  expect(heightOf({})).toBe("h-button");
  expect(heightOf({ variant: "secondary" })).toBe("h-button");
  expect(heightOf({ size: "xs" })).toBe("h-button-xs");
  expect(heightOf({ size: "sm" })).toBe("h-button-sm");
  expect(heightOf({ size: "lg" })).toBe("h-button-lg");
});

it("keeps links as plain text at any size", () => {
  expect(heightOf({ variant: "link" })).toBeUndefined();
  expect(heightOf({ variant: "link", size: "lg" })).toBeUndefined();
});

it("keeps its pressed style while disabled, so enabling it does not rebuild it", () => {
  const classOf = (props: Partial<ButtonProps>) =>
    Button({ title: "Save", ...props }).props.className as string;
  expect(classOf({ disabled: true })).toContain("active:opacity-70");
  expect(classOf({ loading: true })).toContain("active:opacity-70");
  expect(classOf({})).not.toContain(" opacity-60");
});
