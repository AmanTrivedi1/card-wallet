import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { ScreenHeaderSkeleton } from "@/components/ui/screen-header-skeleton";
import { BalanceSkeleton } from "@/features/split/balances/components/balance-skeleton";
import { ExpenseRowsSkeleton } from "@/features/split/expenses/components/expense-rows-skeleton";

export function FriendBalancesSkeleton() {
  return (
    <Screen contentClassName="gap-space-md">
      <ScreenHeaderSkeleton back="/split" />
      <BalanceSkeleton isFriend />
      <SkeletonGroup isSilent>
        <Card variant="list">
          <ExpenseRowsSkeleton hasArrow count={2} />
        </Card>
      </SkeletonGroup>
    </Screen>
  );
}
