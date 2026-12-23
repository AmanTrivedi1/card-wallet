import { cn } from "@/utils/cn";
import { Text } from "react-native";

export type FieldLabelProps = {
  label: string;
  hint?: string;
  className?: string;
};

export function FieldLabel({ label, hint, className }: FieldLabelProps) {
  return (
    <Text className={cn("type-label text-muted-foreground", className)}>
      {label}
      {hint ? (
        <Text className="type-small tracking-normal text-muted-foreground/70 normal-case">
          {` · ${hint}`}
        </Text>
      ) : null}
    </Text>
  );
}
