import { Text, View } from "react-native";
import { Controller } from "react-hook-form";
import { useTheme } from "@/theme/use-theme";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { LockKeyhole } from "lucide-react-native";
import { Checkbox } from "@/components/ui/checkbox";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { FormField } from "@/components/ui/form-field";
import { StatementFileRow } from "./statement-file-row";
import { AccentText } from "@/components/ui/accent-text";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { StatementFile } from "@/features/statements/statements.types";
import { STATEMENT_PASSWORD_MESSAGES } from "@/features/statements/statements.messages";
import type { StatementPasswordValues } from "@/features/statements/statements.schemas";
import { useStatementPasswordForm } from "@/features/statements/hooks/use-statement-password-form";

export type StatementPasswordSheetProps = {
  isOpen: boolean;
  file: StatementFile;
  errorMessage: string | null;
  onUnlock: (values: StatementPasswordValues) => void;
  onCancel: () => void;
};

export function StatementPasswordSheet({
  isOpen,
  file,
  errorMessage,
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
      <LockKeyhole color={colors.accent} size={ICON_SIZE.badge} strokeWidth={ICON_STROKE.line} />
      <Text accessibilityRole="header" className="mt-space-sm type-title text-foreground">
        {STATEMENT_PASSWORD_MESSAGES.titleStart}
        <AccentText>{STATEMENT_PASSWORD_MESSAGES.titleAccent}</AccentText>
      </Text>

      <StatementFileRow className="mt-space-lg" file={file} />
      {errorMessage ? <Notice className="mt-space-md" message={errorMessage} /> : null}

      <View className="mt-space-lg">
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
            className="mt-space-lg"
            checked={field.value}
            onCheckedChange={field.onChange}
            label={STATEMENT_PASSWORD_MESSAGES.remember}
            description={STATEMENT_PASSWORD_MESSAGES.rememberHint}
          />
        )}
      />

      <View className="mt-space-2xl gap-space-xs">
        <Button title={STATEMENT_PASSWORD_MESSAGES.unlock} onPress={submit} />
        <Button variant="link" title={STATEMENT_PASSWORD_MESSAGES.cancel} onPress={cancel} />
      </View>
    </BottomSheet>
  );
}
