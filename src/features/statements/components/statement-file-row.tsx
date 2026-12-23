import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { FileText } from "lucide-react-native";
import { formatFileSize } from "@/utils/format";
import type { StatementFile } from "@/features/statements/statements.types";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";

export type StatementFileRowProps = {
  file: StatementFile;
  className?: string;
};

export function StatementFileRow({ file, className }: StatementFileRowProps) {
  const { colors } = useTheme();
  const size = formatFileSize(file.sizeBytes);

  return (
    <View
      accessible
      accessibilityLabel={`${STATEMENT_IMPORT_MESSAGES.selectedFile}: ${file.name}, ${size}`}
      className={cn(
        "flex-row items-center gap-4 rounded-xl border border-border bg-card p-4",
        className,
      )}
    >
      <View className="size-12 items-center justify-center rounded-lg border border-border bg-background">
        <FileText color={colors.accent} size={22} strokeWidth={1.8} />
      </View>
      <View className="flex-1">
        <Text
          numberOfLines={1}
          ellipsizeMode="middle"
          className="font-body-semibold text-base text-foreground"
        >
          {file.name}
        </Text>
        <Text className="mt-0.5 font-body text-caption text-muted-foreground">{size}</Text>
      </View>
    </View>
  );
}
