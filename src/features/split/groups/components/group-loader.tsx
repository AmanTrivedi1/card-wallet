import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { isOutdated } from "@/lib/query-client";
import { StatusScreen } from "@/components/ui/status-screen";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useGroup } from "@/features/split/groups/hooks/use-groups";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export type GroupLoaderProps = {
  groupId: string;
  allowDeleted?: boolean;
  children: (group: Group) => ReactNode;
};

export function GroupLoader({ groupId, children, allowDeleted }: GroupLoaderProps) {
  const query = useGroup(groupId);
  if (isOutdated(query)) return <StatusScreen loading message={messages.loading} />;
  if (!query.data || (query.data.isDeleted && !allowDeleted))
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
