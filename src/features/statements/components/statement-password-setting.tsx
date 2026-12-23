import { cn } from "@/utils/cn";
import { useState } from "react";
import { useTheme } from "@/theme/use-theme";
import { KeyRound } from "lucide-react-native";
import { Notice } from "@/components/ui/notice";
import { Pressable, Text, View } from "react-native";
import { AccentText } from "@/components/ui/accent-text";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { STATEMENT_PASSWORD_SETTING_MESSAGES } from "@/features/statements/statements.messages";
import {
  useForgetStatementPassword,
  useSavedStatementPassword,
} from "@/features/statements/hooks/use-saved-statement-password";

export type StatementPasswordSettingProps = {
  cardId: string;
  className?: string;
};

export function StatementPasswordSetting({ cardId, className }: StatementPasswordSettingProps) {
  const { colors } = useTheme();
  const { data: savedPassword } = useSavedStatementPassword(cardId);
  const { forget, isPending, hasFailed } = useForgetStatementPassword(cardId);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  if (!savedPassword) {
    return null;
  }

  const confirmForget = async () => {
    await forget();
    setIsConfirmOpen(false);
  };

  return (
    <View className={cn("gap-space-sm", className)}>
      <View className="flex-row items-center gap-space-sm rounded-xl border border-border bg-card px-space-lg py-space-md">
        <KeyRound color={colors.accent} size={18} strokeWidth={1.8} />
        <View className="flex-1">
          <Text className="font-body text-md text-foreground">
            {STATEMENT_PASSWORD_SETTING_MESSAGES.label}
          </Text>
          <Text className="font-body text-caption text-muted-foreground">
            {STATEMENT_PASSWORD_SETTING_MESSAGES.saved}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => setIsConfirmOpen(true)}
          className="active:opacity-70"
        >
          <Text className="font-body-semibold text-sm text-destructive">
            {STATEMENT_PASSWORD_SETTING_MESSAGES.forget}
          </Text>
        </Pressable>
      </View>
      {hasFailed ? <Notice message={STATEMENT_PASSWORD_SETTING_MESSAGES.forgetFailed} /> : null}

      <ConfirmSheet
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => void confirmForget()}
        icon={KeyRound}
        title={
          <>
            {STATEMENT_PASSWORD_SETTING_MESSAGES.forgetTitleStart}
            <AccentText>{STATEMENT_PASSWORD_SETTING_MESSAGES.forgetTitleAccent}</AccentText>
            {STATEMENT_PASSWORD_SETTING_MESSAGES.forgetTitleEnd}
          </>
        }
        message={STATEMENT_PASSWORD_SETTING_MESSAGES.forgetBody}
        confirmLabel={STATEMENT_PASSWORD_SETTING_MESSAGES.forgetConfirm}
        cancelLabel={STATEMENT_PASSWORD_SETTING_MESSAGES.cancel}
        isConfirming={isPending}
      />
    </View>
  );
}
