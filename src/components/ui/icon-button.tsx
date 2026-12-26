import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { BUTTON_HIT_SLOP } from "./button";
import { useTheme } from "@/theme/use-theme";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, type PressableProps } from "react-native";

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

export type IconButtonProps = Omit<
  PressableProps,
  "children" | "style" | "disabled" | "accessibilityLabel"
> & {
  icon: LucideIcon;
  label: string;
  variant?: keyof typeof VARIANT_CLASSES;
  size?: keyof typeof SIZE_CLASSES;
  color?: string;
  disabled?: boolean;
  className?: string;
};

export function IconButton({
  icon: Icon,
  label,
  variant = "plain",
  size = "default",
  color,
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
    </Pressable>
  );
}
