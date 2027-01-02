import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SettingsRow } from "@/components/ui/settings-row";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { HEALTH_CHECKS } from "@/features/admin/admin.messages";

export function HealthSkeleton() {
  return (
    <SkeletonGroup className="gap-space-md">
      <Card variant="summary" className="gap-space-xs">
        <Skeleton text="type-small-strong" className="w-1/4" />
        <Skeleton text="type-title" className="w-2/3" />
        <Skeleton text="type-caption" className="w-3/4" />
      </Card>
      <Card variant="flush">
        {Object.values(HEALTH_CHECKS).map(({ label }, index) => (
          <SettingsRow
            key={label}
            hasDivider={index > 0}
            label={label}
            action={<Skeleton className="h-4 w-20" />}
          />
        ))}
      </Card>
    </SkeletonGroup>
  );
}
