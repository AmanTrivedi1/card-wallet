import { Text, View } from "react-native";
import type { CardFaceProps } from "./card-face";
import { CardBillBadge } from "./card-bill-badge";

export type CardPictureDetailsProps = Pick<
  CardFaceProps,
  "numberText" | "nameOnCard" | "expiry" | "badge"
> & { hasCornerLogo?: boolean };

export function CardPictureDetails({
  numberText,
  nameOnCard,
  expiry,
  badge,
  hasCornerLogo = false,
}: CardPictureDetailsProps) {
  return (
    <View className="grow flex-row items-end gap-space-sm">
      <View className="min-w-0 flex-1">
        <Text
          adjustsFontSizeToFit
          className="font-body-medium text-base tracking-card-number text-on-artwork text-shadow-artwork"
          numberOfLines={1}
        >
          {numberText}
        </Text>
        <View className="flex-row gap-space-sm">
          {nameOnCard ? (
            <Text
              className="shrink type-caption-medium text-on-artwork uppercase text-shadow-artwork"
              numberOfLines={1}
            >
              {nameOnCard}
            </Text>
          ) : null}
          {expiry ? (
            <Text className="type-caption-medium text-on-artwork text-shadow-artwork">
              {`exp ${expiry}`}
            </Text>
          ) : null}
        </View>
      </View>
      {badge ? (
        <View style={hasCornerLogo ? { marginBottom: "17%" } : undefined}>
          <CardBillBadge isOnPicture label={badge} />
        </View>
      ) : null}
    </View>
  );
}
