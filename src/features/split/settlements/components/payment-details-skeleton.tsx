import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Skeleton } from "@/components/ui/skeleton";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export function PaymentDetailsSkeleton() {
  return (
    <Screen>
      <ScreenHeader back="/split" title={messages.prefix} accent={messages.details} />
      <SkeletonGroup className="pt-space-md">
        <Card className="gap-space-xs">
          <Skeleton text="type-strong" className="w-3/5" />
          <Skeleton text="type-amount" className="w-1/2" />
          <Skeleton text="type-description" className="w-1/2" />
          <Skeleton text="type-description" className="w-2/5" />
          <Skeleton text="type-strong" className="w-1/3" />
        </Card>
      </SkeletonGroup>
      <Button disabled className="mt-space-md" variant="destructive" title={messages.reverse} />
    </Screen>
  );
}
