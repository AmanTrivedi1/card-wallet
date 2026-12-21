import { Mail } from "lucide-react-native";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import {
  useConnections,
  useInviteAction,
} from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import { revokeInvite } from "@/features/split/invitations/services/invitations.service";
import { showInvite } from "@/features/split/invitations/utils/invite-link";
import { useTheme } from "@/theme/use-theme";

export type InvitationListProps = { groups: boolean; children: ReactNode };
export function InvitationList({ groups, children }: InvitationListProps) {
  const { colors } = useTheme();
  const query = useConnections();
  const { busy, failed, run } = useInviteAction();
  const incoming = query.data?.incoming.filter((item) => Boolean(item.group_name) === groups) ?? [];
  const outgoing = query.data?.outgoing.filter((item) => Boolean(item.group_name) === groups) ?? [];
  return (
    <>
      {query.isError && <Notice className="mt-3" message={messages.failed} />}
      {query.isError && (
        <Button variant="link" title={messages.retry} onPress={() => void query.refetch()} />
      )}
      {incoming.length > 0 && (
        <FieldLabel className="mt-4" label={messages.incoming} hint={String(incoming.length)} />
      )}
      {incoming.map((item) => (
        <View
          key={item.id}
          className="mt-2 flex-row items-center gap-3 rounded-xl border border-border bg-card p-3"
        >
          <View className="size-10 items-center justify-center rounded-full bg-accent/10">
            <Mail color={colors.accent} size={20} />
          </View>
          <View className="flex-1">
            <Text className="font-body-semibold text-md text-foreground">
              {item.group_name ?? messages.friend}
            </Text>
            <Text className="font-body text-sm text-muted-foreground">
              {messages.from} {item.name}
            </Text>
          </View>
          <Button
            className="h-11 rounded-full px-4"
            title={messages.review}
            onPress={() => showInvite({ id: item.id })}
          />
        </View>
      ))}
      {children}
      {failed && <Notice className="mt-3" message={messages.failed} />}
      {outgoing.length > 0 && <FieldLabel className="mt-4" label={messages.outgoing} />}
      {outgoing.map((item) => (
        <View
          key={item.id}
          className="mt-3 flex-row items-center gap-2 rounded-xl border border-border bg-card p-3"
        >
          <View className="flex-1">
            <Text className="font-body-semibold text-md text-foreground">{item.name}</Text>
            {item.group_name && (
              <Text className="font-body text-sm text-muted-foreground">{item.group_name}</Text>
            )}
            <Text className="font-body text-sm text-muted-foreground">
              {messages.expires} {new Date(item.expires_at).toLocaleDateString()}
            </Text>
          </View>
          <Button
            variant="link"
            title={messages.revoke}
            disabled={busy}
            onPress={() => void run((user, signal) => revokeInvite(user, signal, item.id))}
          />
        </View>
      ))}
    </>
  );
}
