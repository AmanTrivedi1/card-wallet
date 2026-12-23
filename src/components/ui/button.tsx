import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import type { LucideIcon } from "lucide-react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";

const buttonVariants = cva("flex-row items-center justify-center gap-space-xs", {
  variants: {
    variant: {
      primary: "h-button rounded-lg bg-primary px-space-xl",
      secondary: "h-button rounded-lg border border-border bg-card px-space-xl",
      link: "self-center py-space-xs",
      destructive: "h-button rounded-lg border border-destructive/40 px-space-xl",
      danger: "h-button rounded-lg bg-destructive px-space-xl",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

const labelVariants = cva("font-body-semibold", {
  variants: {
    variant: {
      primary: "text-base text-primary-foreground",
      secondary: "text-base text-foreground",
      link: "text-sm text-accent",
      destructive: "text-base text-destructive",
      danger: "text-base text-background",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export type ButtonProps = Omit<PressableProps, "children" | "style"> &
  VariantProps<typeof buttonVariants> & {
    title: string;
    icon?: LucideIcon;
    loading?: boolean;
    className?: string;
  };

export function Button({
  title,
  variant,
  icon: Icon,
  loading = false,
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
  } as const;
  const isDisabled = Boolean(disabled) || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      {...props}
      disabled={isDisabled}
      className={cn(
        buttonVariants({ variant }),
        isDisabled ? "opacity-60" : "active:opacity-70",
        className,
      )}
    >
      {loading ? (
        <ActivityIndicator color={iconColors[variant ?? "primary"]} />
      ) : (
        <>
          {Icon ? (
            <Icon color={iconColors[variant ?? "primary"]} size={20} strokeWidth={2} />
          ) : null}
          <Text className={labelVariants({ variant })}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
