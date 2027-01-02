import { cn } from "@/utils/cn";
import type { ReactNode } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import type { LucideIcon } from "lucide-react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";

const buttonVariants = cva("flex-row items-center justify-center gap-space-xs", {
  variants: {
    variant: {
      primary: "rounded-lg bg-primary px-button-side",
      secondary: "rounded-lg border border-border bg-card px-button-side",
      link: "self-center py-space-xs",
      destructive: "rounded-lg border border-destructive/40 px-button-side",
      danger: "rounded-lg bg-destructive px-button-side",
      warning: "rounded-lg bg-warning px-button-side",
    },
    size: {
      default: "h-button",
      xs: "h-button-xs",
      sm: "h-button-sm",
      lg: "h-button-lg",
    },
  },
  defaultVariants: {
    size: "default",
    variant: "primary",
  },
});

const labelVariants = cva("", {
  variants: {
    variant: {
      primary: "type-item text-primary-foreground",
      secondary: "type-item text-foreground",
      link: "type-strong text-accent",
      destructive: "type-item text-destructive",
      danger: "type-item text-background",
      warning: "type-item text-background",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const BUTTON_HIT_SLOP = 3;

export type ButtonProps = Omit<PressableProps, "children" | "style"> &
  VariantProps<typeof buttonVariants> & {
    title: string;
    icon?: LucideIcon;
    loading?: boolean;
    fill?: ReactNode;
    className?: string;
  };

export function Button({
  title,
  variant,
  size,
  icon: Icon,
  loading = false,
  fill,
  disabled = false,
  className,
  ...props
}: ButtonProps) {
  const { colors } = useTheme();
  const iconColors = {
    primary: colors.primaryForeground,
    secondary: colors.foreground,
    link: colors.accent,
    destructive: colors.destructive,
    danger: colors.background,
    warning: colors.background,
  } as const;
  const isDisabled = Boolean(disabled) || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      hitSlop={BUTTON_HIT_SLOP}
      {...props}
      disabled={isDisabled}
      className={cn(
        buttonVariants({ variant, size: variant === "link" ? null : size }),
        "active:opacity-70",
        isDisabled && "opacity-60",
        fill && "overflow-hidden",
        className,
      )}
    >
      {fill}
      {loading ? (
        <ActivityIndicator color={iconColors[variant ?? "primary"]} />
      ) : (
        <>
          {Icon ? <Icon color={iconColors[variant ?? "primary"]} size={ICON_SIZE.lg} /> : null}
          <Text className={labelVariants({ variant })}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
