import { GroupList } from "./group-list";
import { Screen } from "@/components/ui/screen";
import { EmptyState } from "@/components/ui/empty-state";
import { ScreenHeader } from "@/components/ui/screen-header";
import { peopleIllustration } from "@/components/ui/illustrations";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export function PastGroups() {
  return (
    <Screen contentClassName="gap-space-xs">
      <ScreenHeader back="/split" title={messages.pastTitle} accent={messages.pastAccent} />
      <GroupList
        isPast
        empty={
          <EmptyState
            illustration={peopleIllustration}
            title={messages.pastEmptyTitle}
            accent={messages.pastEmptyAccent}
            description={messages.pastEmptyHint}
          />
        }
      />
    </Screen>
  );
}
