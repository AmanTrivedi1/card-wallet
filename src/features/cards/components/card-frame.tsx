import { View } from "react-native";
import { Card } from "@/components/ui/card";
import type { PropsWithChildren } from "react";
import { CARD_ASPECT_RATIO } from "@/features/cards/cards.constants";

export type CardFrameProps = PropsWithChildren<{ className?: string }>;

export function CardFrame({ className, children }: CardFrameProps) {
  return (
    <Card variant="flush" className={className}>
      <View className="flex-row">
        {/* Holds the shape of a real card. Taller content, such as large text, still fits. */}
        <View style={{ width: "100%", marginRight: "-100%", aspectRatio: CARD_ASPECT_RATIO }} />
        <View className="w-full">{children}</View>
      </View>
    </Card>
  );
}
