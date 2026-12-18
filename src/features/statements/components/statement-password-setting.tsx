import { KeyRound } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { Notice } from "@/components/ui/notice";
import {
  useForgetStatementPassword,
  useSavedStatementPassword,
} from "@/features/statements/hooks/use-saved-statement-password";
import { STATEMENT_PASSWORD_SETTING_MESSAGES } from "@/features/statements/statements.messages";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

export type StatementPasswordSettingProps = {
  cardId: string;
  className?: string;
};

export function StatementPasswordSetting({ cardId, className }: StatementPasswordSettingProps) {
  const { colors } = useTheme();
  const { data: savedPassword } = useSavedStatementPassword(cardId);
  const { forget, isPending } = useForgetStatementPassword(cardId);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  if (!savedPassword) {
    return null;
  }

  const confirmForget = async () => {
    setHasFailed(false);
    try {
      await forget();
    } catch {
      setHasFailed(true);
    } finally {
      setIsConfirmOpen(false);
    }
  };

  return (
    <View className={cn("gap-3", className)}>
      <View className="flex-row items-center gap-3 rounded-xl border border-border bg-card px-5 py-4">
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
            <Text className="font-display-italic text-accent">
              {STATEMENT_PASSWORD_SETTING_MESSAGES.forgetTitleAccent}
            </Text>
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
