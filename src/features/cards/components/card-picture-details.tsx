import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { NetworkMark } from "./network-mark";
import type { CardFaceProps } from "./card-face";
import { CardBillBadge } from "./card-bill-badge";
import type { CardDesign } from "@/features/cards/cards.types";

export type CardPictureDetailsProps = Pick<
  CardFaceProps,
  "numberText" | "nameOnCard" | "expiry" | "network" | "badge"
> & { design: CardDesign };

export function CardPictureDetails({
  numberText,
  nameOnCard,
  expiry,
  network,
  badge,
  design,
}: CardPictureDetailsProps) {
  const textColor = design.hasLightBackground
    ? "text-on-light-artwork"
    : "text-on-artwork text-shadow-artwork";

  return (
    <View className="grow flex-row items-end gap-space-sm">
      <View className="min-w-0 flex-1">
        <Text
          adjustsFontSizeToFit
          className={cn("font-body-medium text-base tracking-card-number", textColor)}
          numberOfLines={1}
        >
          {numberText}
        </Text>
        <View className="flex-row gap-space-sm">
          {nameOnCard ? (
            <Text
              className={cn("shrink type-caption-medium uppercase", textColor)}
              numberOfLines={1}
            >
              {nameOnCard}
            </Text>
          ) : null}
          {expiry ? (
            <Text className={cn("type-caption-medium", textColor)}>{`exp ${expiry}`}</Text>
          ) : null}
        </View>
      </View>
      <View className="items-end gap-space-xs">
        {badge ? <CardBillBadge isOnPicture label={badge} /> : null}
        <NetworkMark network={network} />
      </View>
    </View>
  );
}
