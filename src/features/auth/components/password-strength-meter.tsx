import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { MIN_PASSWORD_LENGTH } from "@/features/auth/auth.constants";
import { getPasswordStrength, type PasswordStrength } from "@/features/auth/utils/auth.utils";

const BAR_COUNT = 4;

const LEVEL_LABELS: Record<PasswordStrength["level"], string> = {
  empty: `Use ${MIN_PASSWORD_LENGTH}+ characters`,
  weak: "Weak",
  fair: "Fair",
  strong: "Strong",
};

const LEVEL_TEXT_CLASSES: Record<PasswordStrength["level"], string> = {
  empty: "text-muted-foreground",
  weak: "text-destructive",
  fair: "text-muted-foreground",
  strong: "text-success",
};

type PasswordStrengthMeterProps = {
  password: string;
};

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { score, level } = getPasswordStrength(password);

  return (
    <View className="mt-space-xs flex-row items-center gap-space-sm">
      <View className="flex-1 flex-row gap-space-xs">
        {Array.from({ length: BAR_COUNT }, (_, index) => (
          <View
            key={index}
            className={cn("h-1 flex-1 rounded-full", index < score ? "bg-success" : "bg-track")}
          />
        ))}
      </View>
      <Text className={cn("font-body-semibold text-2xs", LEVEL_TEXT_CLASSES[level])}>
        {LEVEL_LABELS[level]}
      </Text>
    </View>
  );
}
