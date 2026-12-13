import { cva, type VariantProps } from "class-variance-authority";
import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";
import { cn } from "@/lib/utils";

const buttonVariants = cva("h-14 flex-row items-center justify-center rounded-lg px-6", {
  variants: {
    variant: {
      primary: "bg-primary",
      secondary: "border border-border bg-card",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

const labelVariants = cva("font-body-semibold text-base", {
  variants: {
    variant: {
      primary: "text-primary-foreground",
      secondary: "text-foreground",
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
