import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import type { Group } from "@/features/split/groups/groups.schemas";
import { GroupCover } from "@/features/split/groups/components/group-cover";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type GroupBalancesSkeletonProps = { group?: Group };

export function GroupBalancesSkeleton({ group }: GroupBalancesSkeletonProps) {
  return (
    <Screen contentClassName="gap-space-lg">
      <ScreenHeader back="/split" title={messages.group} accent={messages.balances} />
      {group ? <GroupCover type={group.type} name={group.name} /> : null}
      <SkeletonGroup className="gap-space-lg">
        {group ? null : <Skeleton className="min-h-36 rounded-xl" />}
        <Skeleton className="h-button rounded-lg" />
        <Card className="gap-space-md">
          {[0, 1, 2].map((index) => (
            <View key={index} className="flex-row justify-between gap-space-xs">
              <Skeleton text="type-strong" className="w-1/3" />
              <Skeleton text="type-strong" className="w-20" />
            </View>
          ))}
        </Card>
        <View className="gap-space-xs">
          <FieldLabel label={messages.suggested} />
          <Card className="gap-space-md">
            {[0, 1].map((index) => (
              <View key={index} className="flex-row justify-between gap-space-xs">
                <Skeleton text="type-strong" className="w-1/2" />
                <Skeleton text="type-strong" className="w-20" />
              </View>
            ))}
          </Card>
        </View>
      </SkeletonGroup>
    </Screen>
  );
}
