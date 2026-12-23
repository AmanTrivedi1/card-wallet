import { cn } from "@/utils/cn";
import { Check } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { ThemeAccent } from "@/theme/theme.types";
import { PROFILE_MESSAGES as messages } from "@/features/profile/profile.messages";

type AccentColorOptionProps = {
  accent: ThemeAccent;
  color: string;
  checkColor: string;
  selected: boolean;
  disabled: boolean;
  onSelect: (accent: ThemeAccent) => void;
};

export function AccentColorOption({
  accent,
  color,
  checkColor,
  selected,
  disabled,
  onSelect,
}: AccentColorOptionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={messages.accents[accent]}
      accessibilityState={{ checked: selected }}
      disabled={disabled}
      onPress={() => onSelect(accent)}
      className="w-1/5 items-center gap-space-2xs active:opacity-70"
    >
      <View
        className={cn(
          "size-touch items-center justify-center rounded-full border-2",
          selected ? "border-accent" : "border-transparent",
        )}
      >
        <View
          className="size-9 items-center justify-center rounded-full"
          style={{ backgroundColor: color }}
        >
          {selected ? <Check color={checkColor} size={20} strokeWidth={2.5} /> : null}
        </View>
      </View>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        className="w-full text-center font-body-medium text-caption text-foreground"
      >
        {messages.accents[accent]}
      </Text>
    </Pressable>
  );
}
