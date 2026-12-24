import { X } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { ACCENT_COLORS } from "@/theme/colors";
import { Button } from "@/components/ui/button";
import { AppearanceSizes } from "./appearance-sizes";
import { CustomColorInput } from "./custom-color-input";
import { IconButton } from "@/components/ui/icon-button";
import { FieldLabel } from "@/components/ui/field-label";
import { AccentColorOption } from "./accent-color-option";
import { DisplayModeOption } from "./display-mode-option";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { THEME_ACCENTS, THEME_MODES } from "@/theme/theme.types";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import type { useAppearance } from "@/features/profile/hooks/use-appearance";
import { PROFILE_MESSAGES as messages } from "@/features/profile/profile.messages";

type AppearanceSheetProps = { appearance: ReturnType<typeof useAppearance> };

export function AppearanceSheet({ appearance }: AppearanceSheetProps) {
  const {
    preference,
    tab,
    selectTab,
    sizes,
    selectSize,
    resetSizes,
    selectedAccent,
    selectMode,
    selectAccent,
    isOpen,
    isSaving,
    saveFailed,
    close,
    confirm,
  } = appearance;
  const { height } = useWindowDimensions();
  const { colors } = useTheme();
  const palette = ACCENT_COLORS[preference.mode];

  return (
    <BottomSheet isOpen={isOpen} onClose={close}>
      <ScrollView
        style={{ maxHeight: height * 0.75 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between">
          <Text accessibilityRole="header" className="type-title text-foreground">
            {messages.appearance}
          </Text>
          <IconButton
            icon={X}
            label={messages.closeAppearance}
            disabled={isSaving}
            onPress={close}
          />
        </View>
        <SegmentedControl
          className="mt-space-md"
          segments={messages.appearanceTabs}
          value={tab}
          onChange={selectTab}
        />
        {tab === "sizes" ? (
          <AppearanceSizes sizes={sizes} onSelect={selectSize} disabled={isSaving} />
        ) : (
          <>
            <FieldLabel className="mt-space-lg mb-space-sm" label={messages.displayMode} />
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={messages.displayMode}
              className="flex-row gap-space-sm"
            >
              {THEME_MODES.map((mode) => (
                <DisplayModeOption
                  key={mode}
                  mode={mode}
                  selected={mode === preference.mode}
                  disabled={isSaving}
                  onSelect={selectMode}
                />
              ))}
            </View>
            <FieldLabel className="mt-space-xl mb-space-sm" label={messages.accentColor} />
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={messages.accentColor}
              className="flex-row flex-wrap gap-y-space-sm"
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
            <CustomColorInput
              value={appearance.input}
              invalid={appearance.invalid}
              onChange={appearance.changeColor}
              disabled={isSaving}
            />
          </>
        )}
        {saveFailed ? (
          <Text
            accessibilityRole="alert"
            className="mt-space-md text-center type-description text-destructive"
          >
            {messages.saveAppearanceFailed}
          </Text>
        ) : null}
        <View className="mt-space-2xl flex-row gap-space-sm">
          {tab === "sizes" ? (
            <Button
              className="flex-1"
              variant="secondary"
              title={messages.backToNormal}
              disabled={isSaving}
              onPress={resetSizes}
            />
          ) : null}
          <Button
            className="flex-1"
            title={messages.done}
            disabled={appearance.invalid}
            onPress={confirm}
            loading={isSaving}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  );
}
