import { View } from "react-native";
import { PrivacyLine } from "./privacy-line";
import { Screen } from "@/components/ui/screen";
import { ListFilter } from "lucide-react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";

export function PurchaseListSkeleton() {
  return (
    <Screen>
      <ScreenHeader back="/split" title={messages.card} accent={messages.purchases} />
      <SkeletonGroup className="py-space-md">
        <Skeleton text="type-description" className="w-1/2" />
      </SkeletonGroup>
      <PrivacyLine icon={ListFilter} message={messages.excluded} />
      <SkeletonGroup isSilent>
        <Skeleton text="type-label" className="mt-space-lg w-1/4" />
        {[0, 1, 2, 3].map((index) => (
          <View
            key={index}
            className="min-h-row flex-row items-center gap-space-sm border-b border-border py-space-xs"
          >
            <Skeleton className="size-10 rounded-lg" />
            <View className="flex-1">
              <Skeleton text="type-row-title" className="w-2/3" />
              <Skeleton text="type-description" className="w-1/3" />
            </View>
            <Skeleton text="type-row-title" className="w-20" />
          </View>
        ))}
      </SkeletonGroup>
    </Screen>
  );
}
