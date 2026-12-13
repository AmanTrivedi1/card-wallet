import { Text } from "react-native";
import { cn } from "@/lib/utils";

export type NoticeProps = {
  message: string;
  variant?: "error" | "success";
  className?: string;
};

const VARIANT_CLASSES = {
  error: "border-destructive/25 bg-destructive/10 text-destructive",
  success: "border-success/25 bg-success/10 text-success",
} as const;

export function Notice({ message, variant = "error", className }: NoticeProps) {
  return (
    <Text
      accessibilityRole={variant === "error" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      className={cn(
        "rounded-md border p-3.5 font-body text-caption",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {message}
    </Text>
  );
}
