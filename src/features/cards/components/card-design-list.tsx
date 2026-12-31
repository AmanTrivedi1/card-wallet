import { useState } from "react";
import { X } from "lucide-react-native";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CardDesignTile } from "./card-design-tile";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import type { CardDesign } from "@/features/cards/cards.types";
import { searchIllustration } from "@/components/ui/illustrations";
import { searchDesigns } from "@/features/cards/utils/card-design";
import { FlatList, Text, useWindowDimensions, View } from "react-native";
import { CARD_DESIGN_MESSAGES as messages } from "@/features/cards/cards.messages";

export type CardDesignListProps = {
  bankName: string;
  designs: readonly CardDesign[];
  selected: CardDesign | undefined;
  onPick: (design: CardDesign | null) => void;
  onClose: () => void;
};

export function CardDesignList({
  bankName,
  designs,
  selected,
  onPick,
  onClose,
}: CardDesignListProps) {
  const { height } = useWindowDimensions();
  const [search, setSearch] = useState("");
  const [choice, setChoice] = useState(selected);

  const confirm = (design: CardDesign | null) => {
    onPick(design);
    onClose();
  };

  return (
    <View className="shrink" style={{ height: height * 0.8 }}>
      <View className="flex-row items-center gap-space-xs">
        <Text accessibilityRole="header" className="flex-1 type-title text-foreground">
          {bankName}
        </Text>
        <IconButton icon={X} label="Close" onPress={onClose} />
      </View>
      <Text className="type-description text-muted-foreground">
        {messages.hint(designs.length)}
      </Text>
      <Input
        accessibilityLabel={messages.search}
        autoCorrect={false}
        className="my-space-sm"
        placeholder={messages.search}
        returnKeyType="search"
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        className="flex-1"
        data={searchDesigns(designs, search)}
        initialNumToRender={8}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(design) => design.id}
        maxToRenderPerBatch={8}
        numColumns={2}
        renderItem={({ item }) => (
          <View className="w-1/2 flex-row">
            <CardDesignTile
              design={item}
              isSelected={item.id === choice?.id}
              onPress={() => setChoice(item)}
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            illustration={searchIllustration}
            title={messages.noMatchTitle}
            accent={messages.noMatchAccent}
            description={messages.noMatch}
          />
        }
        windowSize={5}
      />
      <View className="gap-space-xs border-t border-border pt-space-xs">
        <Button variant="link" title={messages.notHere} onPress={() => confirm(null)} />
        <Button
          disabled={!choice}
          title={choice ? messages.use(choice.name) : messages.pickOne}
          onPress={() => choice && confirm(choice)}
        />
      </View>
    </View>
  );
}
