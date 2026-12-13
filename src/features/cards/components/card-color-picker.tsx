import { Check } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { CARD_COLORS } from "@/features/cards/cards.constants";
import { CARD_COLOR_LABELS } from "@/features/cards/cards.messages";
import type { CardColor } from "@/features/cards/cards.types";
import { CARD_COLOR_CLASSES } from "@/features/cards/components/card-face";
import { COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";

export type CardColorPickerProps = {
  value: CardColor;
  onChange: (color: CardColor) => void;
  className?: string;
};

/** Row of card color swatches, so each saved card is easy to recognize. */
export function CardColorPicker({ value, onChange, className }: CardColorPickerProps) {
  return (
    <View accessibilityRole="radiogroup" className={cn("flex-row gap-3", className)}>
      {CARD_COLORS.map((color) => {
        const isSelected = color === value;
        return (
          <Pressable
            key={color}
            accessibilityLabel={CARD_COLOR_LABELS[color]}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            onPress={() => onChange(color)}
            className={cn(
              "size-12 items-center justify-center rounded-full border-2",
              CARD_COLOR_CLASSES[color],
              isSelected && "border-accent",
            )}
          >
            {isSelected ? <Check color={COLORS.accent} size={18} strokeWidth={2.5} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
