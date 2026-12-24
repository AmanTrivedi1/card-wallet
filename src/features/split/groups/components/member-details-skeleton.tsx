import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FormScreen } from "@/components/ui/form-screen";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { ScreenHeaderSkeleton } from "@/components/ui/screen-header-skeleton";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export function MemberDetailsSkeleton() {
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{
        title: messages.remove,
        variant: "danger",
        loading: true,
      }}
    >
      <ScreenHeaderSkeleton back="/split" />
      <SkeletonGroup>
        <Card className="gap-space-2xs">
          <Skeleton text="type-amount-sm" className="w-2/3" />
          <Skeleton text="type-description" className="w-1/3" />
          <Skeleton text="type-description" className="w-1/2" />
        </Card>
      </SkeletonGroup>
      <Button disabled variant="link" title={messages.backToGroup} />
    </FormScreen>
  );
}
