import { View } from "react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { TransactionRowSkeleton } from "@/features/statements/components/transaction-row-skeleton";

/** Matches AnalyticsTransactionsView below its header. */
export function TransactionsSkeleton() {
  return (
    <SkeletonGroup>
      <Skeleton className="mt-space-lg h-input" />
      <Skeleton className="mt-space-sm h-11 rounded-xl" />
      <View className="mt-space-sm flex-row gap-space-sm">
        <Skeleton className="h-11 flex-1 rounded-xl" />
        <Skeleton className="h-11 flex-1 rounded-xl" />
      </View>
      <Skeleton text="type-label" className="mt-space-xl mb-space-2xs w-16" />
      {[0, 1, 2, 3, 4].map((index) => (
        <TransactionRowSkeleton key={index} className="mt-space-xs" />
      ))}
    </SkeletonGroup>
  );
}
