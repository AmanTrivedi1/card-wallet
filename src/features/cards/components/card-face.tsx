import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import type { CardColor, CardNetwork } from "@/features/cards/cards.types";
import { NetworkMark } from "@/features/cards/components/network-mark";
import { cn } from "@/lib/utils";

/** Background and tinted edge per card color (card-* tokens in global.css). */
export const CARD_COLOR_CLASSES: Record<CardColor, string> = {
  graphite: "bg-card-graphite border-card-graphite-edge",
  gold: "bg-card-gold border-card-gold-edge",
  jade: "bg-card-jade border-card-jade-edge",
  navy: "bg-card-navy border-card-navy-edge",
  plum: "bg-card-plum border-card-plum-edge",
};

export type CardFaceProps = {
  issuerName: string;
  /** e.g. "Neo Platinum · Credit". */
  subtitle?: string;
  /** Masked or formatted number, e.g. "•••• •••• •••• 5648". */
  numberText: string;
  nameOnCard?: string;
  /** "MM/YY". */
  expiry?: string;
  network: CardNetwork;
  color: CardColor;
  /** Small highlighted pill, e.g. "bill on 7 Jan". */
  badge?: string;
  /** Makes the card face tappable (e.g. open card details). */
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Extra content inside the card, under the face (e.g. quick-copy buttons). */
  children?: ReactNode;
  className?: string;
};

/** The one drawing of a payment card, used by Home, Add card and card details. */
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
        className="h-52 justify-between p-5 active:opacity-80"
      >
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1">
            <Text className="font-body-semibold text-base text-foreground" numberOfLines={1}>
              {issuerName}
            </Text>
            {subtitle ? (
              <Text className="font-body text-sm text-muted-foreground" numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          <View className="h-7 w-10 rounded-sm bg-accent" />
        </View>

        <View className="flex-row items-center justify-between gap-3">
          <Text
            adjustsFontSizeToFit
            className="min-w-0 flex-1 font-body-medium text-base tracking-card-number text-foreground"
            numberOfLines={1}
          >
            {numberText}
          </Text>
          <NetworkMark network={network} />
        </View>

        <View className="flex-row items-end justify-between gap-3">
          <View className="min-w-0 flex-1">
            <Text
              className="font-body text-caption text-muted-foreground uppercase"
              numberOfLines={1}
            >
              {nameOnCard || " "}
            </Text>
            <Text className="font-body-medium text-caption text-foreground">
              {expiry ? `exp ${expiry}` : " "}
            </Text>
          </View>
          {badge ? (
            <View className="rounded-full bg-destructive/15 px-3 py-1.5">
              <Text className="font-body-semibold text-caption text-destructive">{badge}</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
      {children}
    </View>
  );
}
