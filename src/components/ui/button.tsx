import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react-native";
import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";
import { COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";

const buttonVariants = cva("flex-row items-center justify-center gap-2", {
  variants: {
    variant: {
      primary: "h-14 rounded-lg bg-primary px-6",
      secondary: "h-14 rounded-lg border border-border bg-card px-6",
      // Text-only action, e.g. "Sign out" or "Back" under a main button.
      link: "self-center py-2",
      // Outlined red action, e.g. "Remove card".
      destructive: "h-14 rounded-lg border border-destructive/40 px-6",
      // Filled red action that confirms something final, e.g. "Log out" in a sheet.
      danger: "h-14 rounded-lg bg-destructive px-6",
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

/** Icon colors per variant (icons take a color prop, not a class). Match labelVariants. */
const ICON_COLORS = {
  primary: COLORS.background,
  secondary: COLORS.foreground,
  link: COLORS.accent,
  destructive: COLORS.destructive,
  danger: COLORS.background,
} as const;

export type ButtonProps = Omit<PressableProps, "children" | "style"> &
  VariantProps<typeof buttonVariants> & {
    title: string;
    /** Optional lucide icon shown before the title. */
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
        <ActivityIndicator className={labelVariants({ variant })} />
      ) : (
        <>
          {Icon ? (
            <Icon color={ICON_COLORS[variant ?? "primary"]} size={20} strokeWidth={2} />
          ) : null}
          <Text className={labelVariants({ variant })}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
