import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useGroup } from "@/features/split/groups/hooks/use-groups";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export type GroupLoaderProps = {
  groupId: string;
  ownerOnly?: boolean;
  children: (group: Group) => ReactNode;
};

export function GroupLoader({ groupId, children, ownerOnly }: GroupLoaderProps) {
  const user = useSplitUser();
  const query = useGroup(groupId);
  if (query.isPending) return <StatusScreen loading message={messages.loading} />;
  if (!query.data || (ownerOnly && query.data.creatorId !== user?.id))
    return (
      <StatusScreen
        message={query.isError ? messages.loadError : messages.unavailable}
        action={{ label: messages.back, href: "/split" }}
      >
        {query.isError && (
          <Button
            title={messages.retry}
            loading={query.isFetching}
            onPress={() => void query.refetch()}
          />
        )}
      </StatusScreen>
    );
  return children(query.data);
}
