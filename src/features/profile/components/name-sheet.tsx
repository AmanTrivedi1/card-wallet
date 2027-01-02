import { Text, View } from "react-native";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { AccentText } from "@/components/ui/accent-text";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { MAX_NAME_LENGTH } from "@/features/auth/auth.constants";
import type { useNameForm } from "@/features/profile/hooks/use-name-form";
import { PROFILE_MESSAGES as messages } from "@/features/profile/profile.messages";

export type NameSheetProps = { form: ReturnType<typeof useNameForm> };

export function NameSheet({ form }: NameSheetProps) {
  return (
    <BottomSheet isOpen={form.isOpen} onClose={form.close}>
      <Text accessibilityRole="header" className="type-title text-foreground">
        {messages.nameTitleStart}
        <AccentText>{messages.nameTitleAccent}</AccentText>
      </Text>
      <Text className="mt-space-xs type-body text-muted-foreground">{messages.nameHint}</Text>
      <View className="mt-space-lg gap-space-sm">
        <FormField control={form.control} name="fullName" label={messages.nameLabel}>
          {(input) => (
            <Input
              {...input}
              type="name"
              editable={!form.isSaving}
              maxLength={MAX_NAME_LENGTH}
              onSubmitEditing={form.submit}
            />
          )}
        </FormField>
        {form.error ? <Notice message={form.error} /> : null}
      </View>
      <View className="mt-space-2xl gap-space-sm">
        <Button
          title={messages.saveName}
          disabled={!form.canSave}
          loading={form.isSaving}
          onPress={form.submit}
        />
        <Button
          variant="secondary"
          title={messages.cancel}
          disabled={form.isSaving}
          onPress={form.close}
        />
      </View>
    </BottomSheet>
  );
}
