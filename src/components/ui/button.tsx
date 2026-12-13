import { cva, type VariantProps } from "class-variance-authority";
import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";
import { cn } from "@/lib/utils";

const buttonVariants = cva("flex-row items-center justify-center", {
  variants: {
    variant: {
      primary: "h-14 rounded-lg bg-primary px-6",
      secondary: "h-14 rounded-lg border border-border bg-card px-6",
      // Text-only action, e.g. "Sign out" or "Back" under a main button.
      link: "self-center py-2",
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
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export type ButtonProps = Omit<PressableProps, "children" | "style"> &
  VariantProps<typeof buttonVariants> & {
    title: string;
    loading?: boolean;
    className?: string;
  };

export function Button({
  title,
  variant,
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
        <Text className={labelVariants({ variant })}>{title}</Text>
      )}
    </Pressable>
  );
}
