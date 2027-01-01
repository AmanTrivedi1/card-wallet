import { cn } from "@/utils/cn";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { KeyRound } from "lucide-react-native";
import { Notice } from "@/components/ui/notice";
import { Pressable, Text, View } from "react-native";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { AccentText } from "@/components/ui/accent-text";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { STATEMENT_PASSWORD_SETTING_MESSAGES } from "@/features/statements/statements.messages";
import {
  useForgetStatementPassword,
  useSavedStatementPasswords,
} from "@/features/statements/hooks/use-saved-statement-password";

export type StatementPasswordSettingProps = {
  cardId: string;
  className?: string;
};

export function StatementPasswordSetting({ cardId, className }: StatementPasswordSettingProps) {
  const { colors } = useTheme();
  const { data: savedPasswords } = useSavedStatementPasswords();
  const { forget, isPending, hasFailed } = useForgetStatementPassword(cardId);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  if (!savedPasswords?.some((saved) => saved.cardId === cardId)) {
    return null;
  }

  const confirmForget = async () => {
    await forget();
    setIsConfirmOpen(false);
  };

  return (
    <View className={cn("gap-space-sm", className)}>
      <Card className="flex-row items-center gap-space-sm">
        <KeyRound color={colors.accent} size={ICON_SIZE.md} strokeWidth={ICON_STROKE.line} />
        <View className="flex-1">
          <Text className="type-body text-foreground">
            {STATEMENT_PASSWORD_SETTING_MESSAGES.label}
          </Text>
          <Text className="type-caption text-muted-foreground">
            {STATEMENT_PASSWORD_SETTING_MESSAGES.saved}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => setIsConfirmOpen(true)}
          className="active:opacity-70"
        >
          <Text className="type-strong text-destructive">
            {STATEMENT_PASSWORD_SETTING_MESSAGES.forget}
          </Text>
        </Pressable>
      </Card>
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
