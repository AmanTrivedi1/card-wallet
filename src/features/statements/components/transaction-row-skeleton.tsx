import { cn } from "@/utils/cn";
import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export type TransactionRowSkeletonProps = { className?: string };

/** Matches StatementTransactionRow. */
export function TransactionRowSkeleton({ className }: TransactionRowSkeletonProps) {
  return (
    <Card className={cn("flex-row items-center gap-space-md", className)}>
      <Skeleton className="size-11 rounded-lg" />
      <View className="flex-1">
        <Skeleton text="type-item" className="w-3/4" />
        <Skeleton text="type-caption" className="mt-space-3xs w-1/2" />
      </View>
      <Skeleton text="type-item" className="w-16" />
    </Card>
  );
}
