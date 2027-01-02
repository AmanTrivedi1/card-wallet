import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SettingsRow } from "@/components/ui/settings-row";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";

const FACTS = [messages.version, messages.joined, messages.lastOpened];

export function PersonSkeleton() {
  return (
    <SkeletonGroup className="gap-space-md">
      <Card variant="flush">
        {FACTS.map((label, index) => (
          <SettingsRow
            key={label}
            hasDivider={index > 0}
            label={label}
            action={<Skeleton className="h-4 w-28" />}
          />
        ))}
      </Card>
      <Skeleton className="h-row rounded-xl" />
      <Skeleton className="h-row rounded-xl" />
    </SkeletonGroup>
  );
}
