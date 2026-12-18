import { LockKeyhole } from "lucide-react-native";
import { Controller } from "react-hook-form";
import { Text, View } from "react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { useStatementPasswordForm } from "@/features/statements/hooks/use-statement-password-form";
import { STATEMENT_PASSWORD_MESSAGES } from "@/features/statements/statements.messages";
import type { StatementPasswordValues } from "@/features/statements/statements.schemas";
import type { StatementFile } from "@/features/statements/statements.types";
import { useTheme } from "@/theme/use-theme";
import { StatementFileRow } from "./statement-file-row";

export type StatementPasswordSheetProps = {
  isOpen: boolean;
  file: StatementFile;
  isWrongPassword: boolean;
  onUnlock: (values: StatementPasswordValues) => void;
  onCancel: () => void;
};

export function StatementPasswordSheet({
  isOpen,
  file,
  isWrongPassword,
  onUnlock,
  onCancel,
}: StatementPasswordSheetProps) {
  const { colors } = useTheme();
  const { control, submit, clearPassword } = useStatementPasswordForm(onUnlock);

  const cancel = () => {
    clearPassword();
    onCancel();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={cancel}>
      <LockKeyhole color={colors.accent} size={26} strokeWidth={1.8} />
      <Text className="mt-3 font-display text-display-sm tracking-display text-foreground">
        {STATEMENT_PASSWORD_MESSAGES.titleStart}
        <Text className="font-display-italic text-accent">
          {STATEMENT_PASSWORD_MESSAGES.titleAccent}
        </Text>
      </Text>

      <StatementFileRow className="mt-5" file={file} />
      {isWrongPassword ? (
        <Notice className="mt-4" message={STATEMENT_PASSWORD_MESSAGES.wrongPassword} />
      ) : null}

      <View className="mt-5">
        <FormField
          control={control}
          name="password"
          label={STATEMENT_PASSWORD_MESSAGES.passwordLabel}
        >
          {(input) => (
            <Input
              type="password"
              {...input}
              accessibilityLabel={STATEMENT_PASSWORD_MESSAGES.passwordLabel}
              placeholder={STATEMENT_PASSWORD_MESSAGES.passwordPlaceholder}
              autoComplete="off"
              importantForAutofill="no"
              autoFocus
              onSubmitEditing={submit}
            />
          )}
        </FormField>
      </View>

      <Controller
        control={control}
        name="shouldRemember"
        render={({ field }) => (
          <Checkbox
            className="mt-5"
            checked={field.value}
            onCheckedChange={field.onChange}
            label={STATEMENT_PASSWORD_MESSAGES.remember}
            description={STATEMENT_PASSWORD_MESSAGES.rememberHint}
          />
        )}
      />

      <View className="mt-7 gap-2">
        <Button title={STATEMENT_PASSWORD_MESSAGES.unlock} onPress={submit} />
        <Button variant="link" title={STATEMENT_PASSWORD_MESSAGES.cancel} onPress={cancel} />
      </View>
    </BottomSheet>
  );
}
