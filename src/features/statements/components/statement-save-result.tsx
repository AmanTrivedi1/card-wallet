import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { STATEMENT_REVIEW_MESSAGES } from "@/features/statements/statements.messages";
import type {
  PasswordSaveStatus,
  StatementSaveState,
} from "@/features/statements/hooks/use-statement-review";

export type StatementSaveResultProps = {
  outcome: Extract<StatementSaveState, { step: "saved" }>["outcome"];
  passwordStatus: PasswordSaveStatus;
  onRetryPassword: () => void;
};

const OUTCOME_MESSAGES = {
  saved: STATEMENT_REVIEW_MESSAGES.saved,
  replaced: STATEMENT_REVIEW_MESSAGES.replaced,
  alreadySaved: STATEMENT_REVIEW_MESSAGES.alreadySaved,
} as const;

const PASSWORD_MESSAGES: Partial<Record<PasswordSaveStatus, string>> = {
  saving: STATEMENT_REVIEW_MESSAGES.passwordSaving,
  saved: STATEMENT_REVIEW_MESSAGES.passwordSaved,
};

export function StatementSaveResult({
  outcome,
  passwordStatus,
  onRetryPassword,
}: StatementSaveResultProps) {
  const passwordMessage = PASSWORD_MESSAGES[passwordStatus];

  return (
    <View className="gap-space-md">
      <Notice variant="success" message={OUTCOME_MESSAGES[outcome]} />
      {passwordMessage ? (
        <Text className="font-body text-caption text-muted-foreground">{passwordMessage}</Text>
      ) : null}
      {passwordStatus === "failed" ? (
        <View className="gap-space-sm">
          <Notice message={STATEMENT_REVIEW_MESSAGES.passwordFailed} />
          <Button
            variant="secondary"
            title={STATEMENT_REVIEW_MESSAGES.retryPassword}
            onPress={onRetryPassword}
          />
        </View>
      ) : null}
      <Button
        title={STATEMENT_REVIEW_MESSAGES.done}
        disabled={passwordStatus === "saving"}
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
      />
    </View>
  );
}
