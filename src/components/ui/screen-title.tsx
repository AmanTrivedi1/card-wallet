import { cn } from "@/utils/cn";
import { Text } from "react-native";
import { AccentText } from "./accent-text";

export type ScreenTitleProps = {
  title: string;
  accent?: string;
  isLarge?: boolean;
  isOneLine?: boolean;
};

export function ScreenTitle({
  title,
  accent,
  isLarge = false,
  isOneLine = false,
}: ScreenTitleProps) {
  return (
    <Text
      accessibilityRole="header"
      numberOfLines={isOneLine ? 1 : undefined}
      className={cn("text-foreground", isLarge ? "type-title-lg" : "type-title")}
    >
      {title}
      {accent ? <AccentText>{accent}</AccentText> : null}
    </Text>
  );
}
