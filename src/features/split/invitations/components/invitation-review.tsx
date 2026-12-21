import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { GroupCover } from "@/features/split/groups/components/group-cover";
import { useInviteAction } from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import type {
  InviteAction,
  InviteResponse,
  InviteTarget,
} from "@/features/split/invitations/invitations.schemas";
import { respondToInvite } from "@/features/split/invitations/services/invitations.service";
import { currentInvite, showInvite } from "@/features/split/invitations/utils/invite-link";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export type InvitationReviewProps = { target: InviteTarget };
export function InvitationReview({ target }: InvitationReviewProps) {
  const userId = useSplitUser()?.id;
  const { busy, failed, run } = useInviteAction();
  const [result, setResult] = useState<InviteResponse>();
  const [retry, setRetry] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    const { signal } = controller;
    respondToInvite(userId, signal, target, "review")
      .then((data) => {
        if (!signal.aborted) setResult(data);
      })
      .catch(() => {
        if (!signal.aborted) setLoadFailed(true);
      });
    return () => controller.abort();
  }, [target, userId, retry]);

  const close = () => showInvite(null);
  async function respond(action: InviteAction) {
    const response = await run((id, signal) => respondToInvite(id, signal, target, action));
    if (!response || currentInvite() !== target) return;
    if (response.status === "accepted" && response.group_id) {
      close();
      router.navigate({
        pathname: "/split/groups/[groupId]",
        params: { groupId: response.group_id },
      });
    } else if (
      response.status === "accepted" ||
      response.status === "declined" ||
      response.status === "blocked"
    ) {
      close();
      router.navigate("/split");
    } else setResult(response);
  }
  return (
    <BottomSheet isOpen onClose={close}>
      <ScrollView contentContainerClassName="gap-4">
        {!result && !loadFailed && (
          <ActivityIndicator accessibilityLabel={messages.loading} className="text-accent" />
        )}
        {(failed || loadFailed) && <Notice message={messages.failed} />}
        {loadFailed && (
          <Button
            title={messages.retry}
            onPress={() => {
              setLoadFailed(false);
              setRetry(retry + 1);
            }}
          />
        )}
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
            <View className="gap-2 rounded-xl border border-border bg-card p-4">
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
