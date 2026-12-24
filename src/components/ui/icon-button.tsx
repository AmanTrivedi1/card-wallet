import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, type PressableProps } from "react-native";

const VARIANT_CLASSES = {
  primary: "rounded-full bg-primary",
  outline: "rounded-full border border-border-strong bg-card",
  square: "rounded-md border border-border bg-card",
  plain: "",
} as const;

export type IconButtonProps = Omit<
  PressableProps,
  "children" | "style" | "disabled" | "accessibilityLabel"
> & {
  icon: LucideIcon;
  label: string;
  variant?: keyof typeof VARIANT_CLASSES;
  color?: string;
  disabled?: boolean;
  className?: string;
};

export function IconButton({
  icon: Icon,
  label,
  variant = "plain",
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
    square: colors.foreground,
    plain: colors.foreground,
  } as const;
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      accessibilityLabel={label}
      accessibilityState={{ ...accessibilityState, disabled }}
      disabled={disabled}
      className={cn(
        "size-touch items-center justify-center",
        VARIANT_CLASSES[variant],
        disabled ? "opacity-60" : "active:opacity-70",
        className,
      )}
    >
      <Icon color={color ?? variantColors[variant]} size={ICON_SIZE.xxl} />
    </Pressable>
  );
}
