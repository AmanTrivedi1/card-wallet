import { isOutdated } from "@/lib/query-client";
import type { ReactElement, ReactNode } from "react";
import { StatusScreen } from "@/components/ui/status-screen";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useGroup } from "@/features/split/groups/hooks/use-groups";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export type GroupLoaderProps = {
  groupId: string;
  allowDeleted?: boolean;
  /** Matches the screen that is about to appear. Leave it out for a short check before an action. */
  skeleton?: ReactElement;
  children: (group: Group) => ReactNode;
};

export function GroupLoader({ groupId, children, allowDeleted, skeleton }: GroupLoaderProps) {
  const query = useGroup(groupId);
  if (isOutdated(query)) return skeleton ?? <StatusScreen loading message={messages.loading} />;
  if (!query.data || (query.data.isDeleted && !allowDeleted))
    return (
      <StatusScreen
        message={query.isError ? messages.loadError : messages.unavailable}
        action={{ label: messages.back, href: "/split" }}
        onRetry={query.isError ? () => void query.refetch() : undefined}
        isRetrying={query.isFetching}
      />
    );
  return children(query.data);
}
