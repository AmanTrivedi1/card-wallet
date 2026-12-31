import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { CardDesignTile } from "./card-design-tile";
import { CardDesignList } from "./card-design-list";
import { FieldLabel } from "@/components/ui/field-label";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { CardFormState } from "@/features/cards/hooks/use-card-form";
import { CARD_DESIGN_MESSAGES as messages } from "@/features/cards/cards.messages";

export type CardDesignFieldProps = Pick<CardFormState, "cardDesign" | "pickDesign"> & {
  issuerName: string;
};

export function CardDesignField({ cardDesign, pickDesign, issuerName }: CardDesignFieldProps) {
  const { designs, selected, suggestions, isListOpen, openList, closeList } = cardDesign;
  if (designs.length === 0) return null;

  return (
    <View className="gap-space-xs">
      <View className="flex-row items-center justify-between">
        <FieldLabel label={messages.title} />
        {designs.length > suggestions.length ? (
          <Button variant="link" title={messages.seeAll} onPress={openList} />
        ) : null}
      </View>
      <View accessibilityRole="radiogroup" className="flex-row gap-space-xs">
        {suggestions.map((design) => (
          <CardDesignTile
            key={design.id}
            design={design}
            isSelected={design === selected}
            onPress={() => pickDesign(design)}
          />
        ))}
      </View>
      {selected ? (
        <Button variant="link" title={messages.notHere} onPress={() => pickDesign(null)} />
      ) : null}
      <BottomSheet isScrollable isOpen={isListOpen} onClose={closeList}>
        <CardDesignList
          bankName={issuerName}
          designs={designs}
          selected={selected}
          onPick={pickDesign}
          onClose={closeList}
        />
      </BottomSheet>
    </View>
  );
}
