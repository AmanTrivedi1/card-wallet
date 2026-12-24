import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";

export function MemberRowsSkeleton() {
  return (
    <SkeletonGroup className="gap-space-sm">
      {[0, 1, 2].map((index) => (
        <Card key={index} className="flex-row items-center gap-space-sm">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton text="type-row-title" className="w-1/2" />
        </Card>
      ))}
    </SkeletonGroup>
  );
}
