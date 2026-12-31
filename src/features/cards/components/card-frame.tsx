import { View } from "react-native";
import type { PropsWithChildren } from "react";
import { CARD_ASPECT_RATIO } from "@/features/cards/cards.constants";

export function CardFrame({ children }: PropsWithChildren) {
  return (
    <View className="flex-row">
      {/* An aspectRatio on the content itself would cut off large text. */}
      <View style={{ width: "100%", marginRight: "-100%", aspectRatio: CARD_ASPECT_RATIO }} />
      <View className="w-full">{children}</View>
    </View>
  );
}
