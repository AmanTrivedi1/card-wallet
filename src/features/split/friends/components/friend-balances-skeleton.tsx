import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { Skeleton } from "@/components/ui/skeleton";
import { BackButton } from "@/components/ui/back-button";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { BalanceSkeleton } from "@/features/split/balances/components/balance-skeleton";
import { ExpenseRowsSkeleton } from "@/features/split/expenses/components/expense-rows-skeleton";

export function FriendBalancesSkeleton() {
  return (
    <Screen contentClassName="gap-space-sm">
      <View className="flex-row items-center gap-space-sm">
        <BackButton fallback="/split" />
        <SkeletonGroup isSilent className="flex-1">
          <Skeleton text="type-title" className="w-2/3" />
        </SkeletonGroup>
      </View>
      <BalanceSkeleton isFriend />
      <SkeletonGroup isSilent>
        <Card variant="list">
          <ExpenseRowsSkeleton hasArrow count={2} />
        </Card>
      </SkeletonGroup>
    </Screen>
  );
}
