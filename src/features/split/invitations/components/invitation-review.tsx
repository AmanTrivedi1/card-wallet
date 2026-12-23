import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { GroupCover } from "@/features/split/groups/components/group-cover";
import { useInviteReview } from "@/features/split/invitations/hooks/use-invitations";
import type { InviteTarget } from "@/features/split/invitations/invitations.schemas";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";

export type InvitationReviewProps = { target: InviteTarget };
export function InvitationReview({ target }: InvitationReviewProps) {
  const { result, loadFailed, retry, respond, close, busy, failed } = useInviteReview(target);
  return (
    <BottomSheet isOpen onClose={close}>
      <ScrollView contentContainerClassName="gap-space-md">
        {!result && !loadFailed && (
          <ActivityIndicator accessibilityLabel={messages.loading} className="text-accent" />
        )}
        {(failed || loadFailed) && <Notice message={messages.failed} />}
        {loadFailed && <Button title={messages.retry} onPress={retry} />}
        {result && result.status !== "pending" && (
          <Notice message={messages.statuses[result.status]} />
        )}
        {result?.status === "pending" && (
          <>
            <Text
              accessibilityRole="header"
              className="font-display text-display-sm text-foreground"
            >
              {result.group_name ? messages.join : messages.friend}
            </Text>
            {result.group_type && result.group_name && (
              <GroupCover type={result.group_type} name={result.group_name} />
            )}
            <View className="gap-space-xs rounded-xl border border-border bg-card p-card">
              <Text className="font-body-semibold text-md text-foreground">
                {messages.from} {result.inviter}
              </Text>
              <Text className="font-body text-sm text-muted-foreground">
                {result.group_name ? messages.groupHistory : messages.directHistory}
              </Text>
              <Text className="font-body-semibold text-sm text-foreground">
                {messages.joinAs} {result.identity}
              </Text>
              <Text className="font-body text-sm text-muted-foreground">{messages.privacy}</Text>
            </View>
            <Button
              title={result.group_name ? messages.join : messages.accept}
              loading={busy}
              onPress={() => void respond("accept")}
            />
            <Button
              variant="secondary"
              title={messages.decline}
              disabled={busy}
              onPress={() => void respond("decline")}
            />
            <Button
              variant="link"
              title={messages.block}
              disabled={busy}
              onPress={() => void respond("block")}
            />
          </>
        )}
        <Button variant="link" title={messages.cancel} onPress={close} />
      </ScrollView>
    </BottomSheet>
  );
}
