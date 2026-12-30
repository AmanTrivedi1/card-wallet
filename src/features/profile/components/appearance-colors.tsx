import { View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { ACCENT_COLORS } from "@/theme/colors";
import { THEME_ACCENTS } from "@/theme/theme.types";
import { CustomColorInput } from "./custom-color-input";
import { FieldLabel } from "@/components/ui/field-label";
import { AccentColorOption } from "./accent-color-option";
import type { useAppearance } from "@/features/profile/hooks/use-appearance";
import { PROFILE_MESSAGES as messages } from "@/features/profile/profile.messages";

type AppearanceColorsProps = { appearance: ReturnType<typeof useAppearance> };

export function AppearanceColors({ appearance }: AppearanceColorsProps) {
  const { preference, selectedAccent, selectAccent, input, invalid, changeColor, isSaving } =
    appearance;
  const { colors } = useTheme();
  const palette = ACCENT_COLORS[preference.mode];

  return (
    <View className="flex-1 justify-between gap-space-lg">
      <View className="gap-space-xs">
        <FieldLabel label={messages.accentColor} />
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={messages.accentColor}
          className="flex-row"
        >
          {THEME_ACCENTS.map((accent) => (
            <AccentColorOption
              key={accent}
              accent={accent}
              color={palette[accent]}
              checkColor={colors.accentForeground}
              selected={accent === selectedAccent}
              disabled={isSaving}
              onSelect={selectAccent}
            />
          ))}
        </View>
      </View>
      <CustomColorInput
        value={input}
        invalid={invalid}
        onChange={changeColor}
        disabled={isSaving}
      />
    </View>
  );
}
