import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Mail } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { showInvite } from "@/features/split/invitations/utils/invite-link";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import {
  useConnections,
  useRevokeInvite,
} from "@/features/split/invitations/hooks/use-invitations";

export type InvitationListProps = { groups: boolean; children: ReactNode };
export function InvitationList({ groups, children }: InvitationListProps) {
  const { colors } = useTheme();
  const query = useConnections();
  const { revoke, busy, failed } = useRevokeInvite();
  const incoming = query.data?.incoming.filter((item) => Boolean(item.group_name) === groups) ?? [];
  const outgoing = query.data?.outgoing.filter((item) => Boolean(item.group_name) === groups) ?? [];
  return (
    <>
      {query.isError && (
        <RetryNotice
          className="mt-space-sm"
          message={messages.failed}
          isRetrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
      )}
      {incoming.length > 0 && (
        <FieldLabel
          className="mt-space-md"
          label={messages.incoming}
          hint={String(incoming.length)}
        />
      )}
      {incoming.map((item) => (
        <View
          key={item.id}
          className="mt-space-xs flex-row items-center gap-space-sm rounded-xl border border-border bg-card p-space-sm"
        >
          <View className="size-10 items-center justify-center rounded-full bg-accent/10">
            <Mail color={colors.accent} size={20} />
          </View>
          <View className="flex-1">
            <Text className="type-row-title text-foreground">
              {item.group_name ?? messages.friend}
            </Text>
            <Text className="type-description text-muted-foreground">
              {messages.from} {item.name}
            </Text>
          </View>
          <Button
            className="h-11 px-space-md"
            title={messages.review}
            onPress={() => showInvite({ id: item.id })}
          />
        </View>
      ))}
      {children}
      {failed && <Notice className="mt-space-sm" message={messages.failed} />}
      {outgoing.length > 0 && <FieldLabel className="mt-space-md" label={messages.outgoing} />}
      {outgoing.map((item) => (
        <View
          key={item.id}
          className="mt-space-sm flex-row items-center gap-space-xs rounded-xl border border-border bg-card p-space-sm"
        >
          <View className="flex-1">
            <Text className="type-row-title text-foreground">{item.name}</Text>
            {item.group_name && (
              <Text className="type-description text-muted-foreground">{item.group_name}</Text>
            )}
            <Text className="type-description text-muted-foreground">
              {messages.expires} {new Date(item.expires_at).toLocaleDateString()}
            </Text>
          </View>
          <Button
            variant="link"
            title={messages.revoke}
            disabled={busy}
            onPress={() => void revoke(item.id)}
          />
        </View>
      ))}
    </>
  );
}
