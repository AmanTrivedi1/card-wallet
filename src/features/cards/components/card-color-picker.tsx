import { Check } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { CARD_COLORS } from "@/features/cards/cards.constants";
import { CARD_COLOR_LABELS } from "@/features/cards/cards.messages";
import type { CardColor } from "@/features/cards/cards.types";
import { getColors } from "@/theme/colors";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";
import { CARD_COLOR_CLASSES } from "./card-face";

export type CardColorPickerProps = {
  value: CardColor;
  onChange: (color: CardColor) => void;
  className?: string;
};

export function CardColorPicker({ value, onChange, className }: CardColorPickerProps) {
  const { preference } = useTheme();
  const checkColor = getColors({ ...preference, mode: "dark" }).accent;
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
            {isSelected ? <Check color={checkColor} size={18} strokeWidth={2.5} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
