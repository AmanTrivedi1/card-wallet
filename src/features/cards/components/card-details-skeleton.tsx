import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { Skeleton } from "@/components/ui/skeleton";
import { CardFaceSkeleton } from "./card-face-skeleton";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { CARD_DETAILS_MESSAGES as messages } from "@/features/cards/cards.messages";

const SECTIONS = [
  {
    className: "mt-space-lg",
    rows: [
      { label: messages.cardNumber, canCopy: true },
      { label: messages.cvv, canCopy: true },
      { label: messages.expiry, canCopy: true },
      { label: messages.nameOnCard, canCopy: false },
    ],
  },
  {
    className: "mt-space-md",
    rows: [
      { label: messages.cardType, canCopy: false },
      { label: messages.billDate, canCopy: false },
      { label: messages.reminder, canCopy: false },
    ],
  },
];

/** Matches CardDetailsView. */
export function CardDetailsSkeleton() {
  return (
    <Screen>
      <ScreenHeader back="/home" title={messages.titleStart} accent={messages.titleAccent} />
      <SkeletonGroup>
        <CardFaceSkeleton className="mt-space-lg" />
        <Skeleton className="mt-space-md h-button rounded-lg" />
        {SECTIONS.map(({ className, rows }) => (
          <Card key={className} variant="flush" className={className}>
            {rows.map(({ label, canCopy }, index) => (
              <View
                key={label}
                className={cn(
                  "min-h-row flex-row items-center gap-space-sm px-space-md",
                  index > 0 && "border-t border-border",
                )}
              >
                <View className="flex-1 gap-space-3xs py-space-sm">
                  <Text className="type-caption text-muted-foreground">{label}</Text>
                  <Skeleton text="type-value-lg" className="w-1/2" />
                </View>
                {canCopy ? <Skeleton className="size-11" /> : null}
              </View>
            ))}
          </Card>
        ))}
      </SkeletonGroup>
    </Screen>
  );
}
