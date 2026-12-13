import { Text, View } from "react-native";
import type { CardNetwork } from "@/features/cards/cards.types";
import { formatCardNumberPreview } from "@/features/cards/cards.utils";
import { NetworkMark } from "@/features/cards/components/network-mark";
import { cn } from "@/lib/utils";

export type CardPreviewProps = {
  number: string;
  nameOnCard: string;
  expiry: string;
  network: CardNetwork;
  className?: string;
};

/** Live card artwork for the Add card screen. Presentational only; nothing is stored. */
export function CardPreview({ number, nameOnCard, expiry, network, className }: CardPreviewProps) {
  const displayName = nameOnCard.trim() ? nameOnCard.toUpperCase() : "YOUR NAME";

  return (
    <View
      className={cn(
        "h-44 justify-between rounded-xl border border-border-strong bg-card-graphite p-5 shadow-card",
        className,
      )}
    >
      <View className="flex-row items-center justify-between">
        <View className="h-6.5 w-9 rounded-sm bg-accent" />
        <NetworkMark network={network} />
      </View>
      <Text
        adjustsFontSizeToFit
        className="font-body-medium text-base tracking-card-number text-foreground"
        numberOfLines={1}
      >
        {formatCardNumberPreview(number)}
      </Text>
      <View className="flex-row items-center justify-between">
        <Text
          className="mr-3 min-w-0 flex-1 font-body text-caption text-muted-foreground"
          numberOfLines={1}
        >
          {displayName}
        </Text>
        <Text className="font-body text-caption text-muted-foreground">{expiry || "MM/YY"}</Text>
      </View>
    </View>
  );
}
