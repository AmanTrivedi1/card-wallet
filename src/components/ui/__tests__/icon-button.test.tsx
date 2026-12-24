import type { LucideIcon } from "lucide-react-native";
import { IconButton, type IconButtonProps } from "@/components/ui/icon-button";

jest.mock("lucide-react-native", () => ({}));
jest.mock("@/theme/use-theme", () => ({ useTheme: () => ({ colors: {} }) }));

const icon = (() => null) as unknown as LucideIcon;
const sizeOf = (size?: IconButtonProps["size"]) =>
  IconButton({ icon, label: "Close", size }).props.className.match(/\bsize-\S+/)?.[0];

it("follows the app's button size unless one is chosen", () => {
  expect(sizeOf()).toBe("size-button");
  expect(sizeOf("xs")).toBe("size-button-xs");
  expect(sizeOf("sm")).toBe("size-button-sm");
  expect(sizeOf("lg")).toBe("size-button-lg");
});
