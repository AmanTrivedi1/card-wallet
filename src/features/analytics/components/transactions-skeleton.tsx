import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { TransactionRowSkeleton } from "@/features/statements/components/transaction-row-skeleton";

export function TransactionsSkeleton() {
  return (
    <SkeletonGroup>
      <Skeleton text="type-description" className="mt-space-xs w-1/2" />
      <Skeleton text="type-label" className="mt-space-xl mb-space-2xs w-16" />
      {[0, 1, 2, 3, 4].map((index) => (
        <TransactionRowSkeleton key={index} className="mt-space-xs" />
      ))}
    </SkeletonGroup>
  );
}
