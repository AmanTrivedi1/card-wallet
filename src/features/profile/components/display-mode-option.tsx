import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text } from "react-native";
import { Moon, Sun } from "lucide-react-native";
import type { ThemeMode } from "@/theme/theme.types";
import { PROFILE_MESSAGES as messages } from "@/features/profile/profile.messages";

type DisplayModeOptionProps = {
  mode: ThemeMode;
  selected: boolean;
  disabled: boolean;
  onSelect: (mode: ThemeMode) => void;
};

export function DisplayModeOption({ mode, selected, disabled, onSelect }: DisplayModeOptionProps) {
  const { colors } = useTheme();
  const Icon = mode === "light" ? Sun : Moon;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={messages.modes[mode]}
      accessibilityState={{ checked: selected }}
      disabled={disabled}
      onPress={() => onSelect(mode)}
      className={cn(
        "flex-1 items-center gap-space-xs rounded-lg border-2 py-space-md active:opacity-70",
        selected ? "border-accent bg-accent/10" : "border-border bg-muted",
      )}
    >
      <Icon color={selected ? colors.accent : colors.foreground} size={26} strokeWidth={1.8} />
      <Text className="font-body-semibold text-md text-foreground">{messages.modes[mode]}</Text>
    </Pressable>
  );
}
