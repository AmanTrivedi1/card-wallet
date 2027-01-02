import { Text, View } from "react-native";
import { Send } from "lucide-react-native";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { SettingsRow } from "@/components/ui/settings-row";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { ScreenHeader } from "@/components/ui/screen-header";
import { LeaveSheet } from "@/features/split/shared/leave-sheet";
import { useMessageForm } from "@/features/admin/hooks/use-message-form";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";
import {
  MAX_BODY_LENGTH,
  MAX_TITLE_LENGTH,
  type AdminPerson,
} from "@/features/admin/admin.schemas";

const AUDIENCES = [
  { audience: "everyone", count: "people" },
  { audience: "oldVersions", count: "oldVersions" },
] as const;

export type MessageFormProps = { person: Pick<AdminPerson, "id" | "name" | "email"> | null };

export function MessageForm({ person }: MessageFormProps) {
  const form = useMessageForm(person?.id ?? null);
  const { summary, reached } = form;
  return (
    <FormScreen
      contentClassName="gap-space-md"
      action={{
        title: form.isUncertain ? messages.tryAgain : messages.send[form.audience],
        loading: form.isSending,
        disabled: !reached,
        onPress: () => void form.review(),
      }}
      actionHint={
        form.error ? (
          <Notice message={form.error} />
        ) : person || reached === undefined ? null : (
          <Text className="text-center type-caption text-muted-foreground">
            {messages.reach(reached)}
          </Text>
        )
      }
    >
      <ScreenHeader
        back="/admin/home"
        title={messages.messageStart}
        accent={messages.messageAccent}
      />
      {person ? (
        <Card variant="flush">
          <SettingsRow label={messages.toPerson(person.name)} description={person.email} />
        </Card>
      ) : (
        <View className="gap-space-xs">
          <FieldLabel label={messages.to} />
          <Card variant="flush">
            {AUDIENCES.map(({ audience, count }, index) => (
              <SettingsRow
                key={audience}
                hasDivider={index > 0}
                label={
                  audience === "everyone" ? messages.filters.all : messages.filters.oldVersions
                }
                description={summary && messages.countPeople(summary[count])}
                isSelected={form.audience === audience}
                disabled={form.isLocked}
                onPress={() => form.setAudience(audience)}
              />
            ))}
          </Card>
        </View>
      )}
      <FormField control={form.control} name="title" label={messages.title}>
        {(input) => (
          <Input
            {...input}
            accessibilityLabel={messages.title}
            editable={!form.isLocked}
            maxLength={MAX_TITLE_LENGTH}
            placeholder={messages.titlePlaceholder}
          />
        )}
      </FormField>
      <FormField control={form.control} name="body" label={messages.body}>
        {(input) => (
          <Input
            {...input}
            multiline
            accessibilityLabel={messages.body}
            editable={!form.isLocked}
            maxLength={MAX_BODY_LENGTH}
            placeholder={messages.bodyPlaceholder}
            className="h-28 py-space-sm"
            textAlignVertical="top"
          />
        )}
      </FormField>
      <ConfirmSheet
        isDestructive={false}
        isOpen={form.isConfirmOpen}
        onClose={form.closeConfirm}
        onConfirm={() => void form.confirm()}
        icon={Send}
        title={messages.confirmTitle(reached ?? 0)}
        message={messages.confirmBody}
        confirmLabel={messages.confirm}
        cancelLabel={messages.cancel}
        isConfirming={form.isSending}
      />
      <LeaveSheet sheet={form.leaveSheet} message={messages.leaveHint} />
    </FormScreen>
  );
}
