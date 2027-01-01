import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { BUTTON_HIT_SLOP } from "./button";
import { useTheme } from "@/theme/use-theme";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, Text, View, type PressableProps } from "react-native";

const VARIANT_CLASSES = {
  primary: "rounded-full bg-primary",
  outline: "rounded-full border border-border-strong bg-card",
  success: "rounded-full bg-success",
  square: "rounded-md border border-border bg-card",
  plain: "",
} as const;

const SIZE_CLASSES = {
  default: "size-button",
  xs: "size-button-xs",
  sm: "size-button-sm",
  lg: "size-button-lg",
} as const;

const MAX_SHOWN_COUNT = 9;

export type IconButtonProps = Omit<
  PressableProps,
  "children" | "style" | "disabled" | "accessibilityLabel"
> & {
  icon: LucideIcon;
  label: string;
  variant?: keyof typeof VARIANT_CLASSES;
  size?: keyof typeof SIZE_CLASSES;
  color?: string;
  /** How many things wait behind the button. Say it in `label` too. */
  count?: number;
  disabled?: boolean;
  className?: string;
};

export function IconButton({
  icon: Icon,
  label,
  variant = "plain",
  size = "default",
  color,
  count = 0,
  disabled = false,
  accessibilityState,
  className,
  ...props
}: IconButtonProps) {
  const { colors } = useTheme();
  const variantColors = {
    primary: colors.primaryForeground,
    outline: colors.accent,
    success: colors.background,
    square: colors.foreground,
    plain: colors.foreground,
  } as const;
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={BUTTON_HIT_SLOP}
      {...props}
      accessibilityLabel={label}
      accessibilityState={{ ...accessibilityState, disabled }}
      disabled={disabled}
      className={cn(
        "items-center justify-center",
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        "active:opacity-70",
        disabled && "opacity-60",
        className,
      )}
    >
      <Icon color={color ?? variantColors[variant]} size={ICON_SIZE.xxl} />
      {count > 0 ? (
        <View className="absolute -top-space-2xs -right-space-2xs min-w-5 items-center rounded-full bg-primary px-space-2xs">
          <Text className="type-small-strong text-primary-foreground">
            {count > MAX_SHOWN_COUNT ? `${MAX_SHOWN_COUNT}+` : count}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
