import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useGroup } from "@/features/split/groups/hooks/use-groups";
import { isOutdated } from "@/lib/query-client";

export type GroupLoaderProps = {
  groupId: string;
  /** Show a deleted group instead of treating it as unavailable. */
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
