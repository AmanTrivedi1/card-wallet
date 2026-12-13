import { Text } from "react-native";
import { cn } from "@/lib/utils";

export type FieldLabelProps = {
  label: string;
  hint?: string;
  className?: string;
};

export function FieldLabel({ label, hint, className }: FieldLabelProps) {
  return (
    <Text
      className={cn(
        "font-body-semibold text-xs tracking-label text-muted-foreground uppercase",
        className,
      )}
    >
      {label}
      {hint ? (
        <Text className="font-body tracking-normal text-muted-foreground/70 normal-case">
          {` · ${hint}`}
        </Text>
      ) : null}
    </Text>
  );
}
