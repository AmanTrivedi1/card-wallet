import { cn } from "@/utils/cn";
import type { ReactNode } from "react";
import { NetworkMark } from "./network-mark";
import { CardSurface } from "@/theme/card-surface";
import { Pressable, Text, View } from "react-native";
import type { CardColor, CardNetwork } from "@/features/cards/cards.types";

export const CARD_COLOR_CLASSES: Record<CardColor, string> = {
  graphite: "bg-card-graphite border-card-graphite-edge",
  gold: "bg-card-gold border-card-gold-edge",
  jade: "bg-card-jade border-card-jade-edge",
  navy: "bg-card-navy border-card-navy-edge",
  plum: "bg-card-plum border-card-plum-edge",
};

export type CardFaceProps = {
  issuerName: string;
  subtitle?: string;
  numberText: string;
  nameOnCard?: string;
  expiry?: string;
  network: CardNetwork;
  color: CardColor;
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
  color,
  badge,
  onPress,
  accessibilityLabel,
  children,
  className,
}: CardFaceProps) {
  return (
    <CardSurface>
      <View
        className={cn(
          "overflow-hidden rounded-xl border shadow-card",
          CARD_COLOR_CLASSES[color],
          className,
        )}
      >
        <Pressable
          accessibilityLabel={accessibilityLabel}
          accessibilityRole={onPress ? "button" : undefined}
          disabled={!onPress}
          onPress={onPress}
          className="h-card-face justify-between p-space-lg active:opacity-80"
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
      </View>
    </CardSurface>
  );
}
