import { cn } from "@/utils/cn";
import { Text } from "react-native";
import { AccentText } from "./accent-text";

export type ScreenTitleProps = {
  title: string;
  accent?: string;
  isLarge?: boolean;
};

export function ScreenTitle({ title, accent, isLarge = false }: ScreenTitleProps) {
  return (
    <Text
      accessibilityRole="header"
      numberOfLines={1}
      className={cn("text-foreground", isLarge ? "type-title-lg" : "type-title")}
    >
      {title}
      {accent ? <AccentText>{accent}</AccentText> : null}
    </Text>
  );
}
