import { cn } from "@/utils/cn";
import type { PropsWithChildren } from "react";
import { Pressable, View, type PressableProps } from "react-native";

const VARIANT_CLASSES = {
  content: "p-card",
  summary: "p-space-lg",
  list: "px-card",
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
  if (!onPress)
    return (
      <View className={cardClassName} {...props}>
        {children}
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
      {children}
    </Pressable>
  );
}
