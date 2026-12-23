import { cn } from "@/utils/cn";
import { Check } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { BottomSheet } from "./bottom-sheet";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { Pressable, ScrollView, Text } from "react-native";

export type SelectOption = {
  id: string;
  label: string;
};

export type SelectSheetProps = {
  isOpen: boolean;
  title: string;
  options: readonly SelectOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
};

export function SelectSheet({
  isOpen,
  title,
  options,
  selectedId,
  onSelect,
  onClose,
}: SelectSheetProps) {
  const { colors } = useTheme();

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose}>
      <Text accessibilityRole="header" className="type-title text-foreground">
        {title}
      </Text>
      <ScrollView className="mt-space-md max-h-96 rounded-xl border border-border bg-card">
        {options.map((option, index) => {
          const isSelected = option.id === selectedId;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              onPress={() => {
                onSelect(option.id);
                onClose();
              }}
              className={cn(
                "min-h-row-compact flex-row items-center gap-space-sm px-space-md py-space-sm active:opacity-70",
                index > 0 && "border-t border-border",
              )}
            >
              <Text className="flex-1 type-body text-foreground">{option.label}</Text>
              {isSelected ? (
                <Check color={colors.accent} size={ICON_SIZE.md} strokeWidth={ICON_STROKE.tick} />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </BottomSheet>
  );
}
