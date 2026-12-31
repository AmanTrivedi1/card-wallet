import { Text, View } from "react-native";
import { NetworkMark } from "./network-mark";
import type { CardFaceProps } from "./card-face";
import { CardBillBadge } from "./card-bill-badge";

export type CardPlainDetailsProps = Pick<
  CardFaceProps,
  "issuerName" | "subtitle" | "numberText" | "nameOnCard" | "expiry" | "badge"
> &
  Partial<Pick<CardFaceProps, "network">>;

export function CardPlainDetails({
  issuerName,
  subtitle,
  numberText,
  nameOnCard,
  expiry,
  network,
  badge,
}: CardPlainDetailsProps) {
  return (
    <View className="grow justify-between gap-space-md">
      <View className="flex-row items-start justify-between gap-space-sm">
        <View className="min-w-0 flex-1">
          <Text className="type-item text-foreground" numberOfLines={1}>
            {issuerName}
          </Text>
          {subtitle ? (
            <Text className="type-description text-muted-foreground" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {network ? <NetworkMark network={network} /> : null}
      </View>

      <Text
        adjustsFontSizeToFit
        className="font-body-medium text-base tracking-card-number text-foreground"
        numberOfLines={1}
      >
        {numberText}
      </Text>

      <View className="flex-row items-end justify-between gap-space-sm">
        <View className="min-w-0 flex-1">
          <Text className="type-caption text-muted-foreground uppercase" numberOfLines={1}>
            {nameOnCard || " "}
          </Text>
          <Text className="type-caption-medium text-foreground">
            {expiry ? `exp ${expiry}` : " "}
          </Text>
        </View>
        {badge ? <CardBillBadge label={badge} /> : null}
      </View>
    </View>
  );
}
