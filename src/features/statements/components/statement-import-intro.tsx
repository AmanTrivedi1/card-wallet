import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { FileLock2 } from "lucide-react-native";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";

export type StatementImportIntroProps = {
  title?: string;
  body?: string;
  className?: string;
};

export function StatementImportIntro({
  title = STATEMENT_IMPORT_MESSAGES.introTitle,
  body = STATEMENT_IMPORT_MESSAGES.introBody,
  className,
}: StatementImportIntroProps) {
  const { colors } = useTheme();

  return (
    <View className={cn("items-center gap-space-xl", className)}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="size-48 items-center justify-center rounded-full border border-border"
      >
        <View className="size-36 items-center justify-center rounded-full border border-border bg-card">
          <FileLock2 color={colors.accent} size={56} strokeWidth={1.4} />
        </View>
      </View>

      <View className="items-center gap-space-xs">
        <Text className="text-center font-display text-display-sm tracking-display text-foreground">
          {title}
        </Text>
        <Text className="text-center font-body text-md text-muted-foreground">{body}</Text>
      </View>
    </View>
  );
}
