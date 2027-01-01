import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CardFaceSkeleton } from "./card-face-skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";

export function CardsSkeleton() {
  return (
    <SkeletonGroup>
      <View className="mt-space-xl flex-row gap-space-sm">
        {[CARD_HOME_MESSAGES.cardsSaved, CARD_HOME_MESSAGES.nextBill].map((label) => (
          <Card key={label} className="flex-1 gap-space-xs">
            <FieldLabel label={label} />
            <Skeleton text="type-amount-sm" className="w-1/2" />
          </Card>
        ))}
      </View>
      <Card className="mt-space-md flex-row items-center gap-space-md">
        <Skeleton className="size-14" />
        <View className="flex-1 gap-space-3xs">
          <Skeleton text="type-row-title" className="w-3/4" />
          <Skeleton text="type-caption" className="w-1/2" />
        </View>
      </Card>
      <View className="mt-space-2xl mb-space-sm flex-row items-center justify-between">
        <FieldLabel label={CARD_HOME_MESSAGES.yourCards} />
        <Text className="type-caption text-muted-foreground">{CARD_HOME_MESSAGES.tapToOpen}</Text>
      </View>
      <View className="gap-space-md pb-space-xl">
        {[0, 1].map((index) => (
          <CardFaceSkeleton key={index} />
        ))}
      </View>
    </SkeletonGroup>
  );
}
