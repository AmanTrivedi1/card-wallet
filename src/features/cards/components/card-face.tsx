import type { ReactNode } from "react";
import { CardFrame } from "./card-frame";
import { NetworkMark } from "./network-mark";
import { Pressable, Text, View } from "react-native";
import type { CardNetwork } from "@/features/cards/cards.types";

export type CardFaceProps = {
  issuerName: string;
  subtitle?: string;
  numberText: string;
  nameOnCard?: string;
  expiry?: string;
  network: CardNetwork;
  badge?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  children?: ReactNode;
  className?: string;
};

export function CardFace({
  issuerName,
  subtitle,
  numberText,
  nameOnCard,
  expiry,
  network,
  badge,
  onPress,
  accessibilityLabel,
  children,
  className,
}: CardFaceProps) {
  return (
    <CardFrame className={className}>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole={onPress ? "button" : undefined}
        disabled={!onPress}
        onPress={onPress}
        className="grow justify-between gap-space-md p-space-lg active:opacity-70"
      >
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
          <NetworkMark network={network} />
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
          {badge ? (
            <View className="rounded-full bg-destructive/15 px-space-sm py-space-xs">
              <Text className="type-caption-strong text-destructive">{badge}</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
      {children}
    </CardFrame>
  );
}
