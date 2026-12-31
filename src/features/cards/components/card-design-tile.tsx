import { cn } from "@/utils/cn";
import { CardPicture } from "./card-picture";
import { Pressable, Text, View } from "react-native";
import type { CardDesign } from "@/features/cards/cards.types";
import { CARD_ASPECT_RATIO } from "@/features/cards/cards.constants";

export type CardDesignTileProps = {
  design: CardDesign;
  isSelected: boolean;
  onPress: () => void;
};

export function CardDesignTile({ design, isSelected, onPress }: CardDesignTileProps) {
  return (
    <Pressable
      accessibilityLabel={design.name}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      onPress={onPress}
      className={cn(
        "min-w-0 flex-1 gap-space-xs rounded-lg border-2 p-space-xs active:opacity-70",
        isSelected ? "border-accent bg-accent/10" : "border-transparent",
      )}
    >
      <View className="items-center" style={{ aspectRatio: CARD_ASPECT_RATIO }}>
        <CardPicture
          isSmall
          design={design}
          className={cn("rounded-xs bg-raised", design.isUpright ? "h-full" : "w-full")}
        />
      </View>
      <Text
        className={cn(
          "text-center type-caption-medium",
          isSelected ? "text-accent" : "text-foreground",
        )}
        numberOfLines={2}
      >
        {design.name}
      </Text>
    </Pressable>
  );
}
