import { cn } from "@/utils/cn";
import type { PropsWithChildren } from "react";
import { Pressable, View, type PressableProps } from "react-native";

const VARIANT_CLASSES = {
  content: "p-card",
  summary: "p-space-lg",
  list: "overflow-hidden px-card",
  flush: "overflow-hidden",
} as const;

export type CardProps = PropsWithChildren<
  Pick<
    PressableProps,
    | "accessible"
    | "accessibilityHint"
    | "accessibilityLabel"
    | "accessibilityRole"
    | "accessibilityState"
    | "disabled"
  > & {
    variant?: keyof typeof VARIANT_CLASSES;
    onPress?: () => void;
    className?: string;
  }
>;

export function Card({
  variant = "content",
  onPress,
  disabled,
  className,
  children,
  ...props
}: CardProps) {
  const cardClassName = cn(
    "rounded-xl border border-border bg-card",
    VARIANT_CLASSES[variant],
    className,
  );
  // Rows draw a line below themselves. Shift the last one under the card's edge.
  const content =
    variant === "list" ? <View style={{ marginBottom: -1 }}>{children}</View> : children;
  if (!onPress)
    return (
      <View className={cardClassName} {...props}>
        {content}
      </View>
    );
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className={cn(cardClassName, disabled ? "opacity-60" : "active:opacity-70")}
      {...props}
    >
      {content}
    </Pressable>
  );
}
