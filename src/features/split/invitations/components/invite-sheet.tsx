import { Input } from "@/components/ui/input";
import { ScrollView, Text } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { useIssueInvite } from "@/features/split/invitations/hooks/use-issue-invite";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";

export type InviteSheetProps = { groupId?: string; onClose: () => void };
export function InviteSheet({ groupId, onClose }: InviteSheetProps) {
  const { control, busy, failed, issued, submit } = useIssueInvite(groupId);
  return (
    <BottomSheet isOpen onClose={onClose}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-space-md">
        <Text accessibilityRole="header" className="font-display text-display-sm text-foreground">
          {groupId ? messages.invite : messages.add}
        </Text>
        {!issued && (
          <>
            <FormField control={control} name="name" label={messages.name}>
              {(input) => (
                <Input
                  {...input}
                  accessibilityLabel={messages.name}
                  maxLength={60}
                  editable={!busy}
                />
              )}
            </FormField>
            <FormField control={control} name="email" label={messages.email}>
              {(input) => (
                <Input
                  {...input}
                  accessibilityLabel={messages.email}
                  type="email"
                  maxLength={254}
                  editable={!busy}
                />
              )}
            </FormField>
          </>
        )}
        <Text className="font-body text-sm text-muted-foreground">
          {issued ? messages.info : messages.emailHint}
        </Text>
        {failed && <Notice message={messages.failed} />}
        <Button
          title={issued ? messages.again : messages.share}
          loading={busy}
          onPress={() => void submit()}
        />
        <Button variant="link" title={issued ? messages.done : messages.cancel} onPress={onClose} />
      </ScrollView>
    </BottomSheet>
  );
}
