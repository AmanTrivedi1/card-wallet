import { X } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { AppearanceSizes } from "./appearance-sizes";
import { SameHeightPanes } from "./same-height-panes";
import { AppearanceColors } from "./appearance-colors";
import { IconButton } from "@/components/ui/icon-button";
import { DisplayModeToggle } from "./display-mode-toggle";
import { BottomSheet } from "@/components/ui/bottom-sheet";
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
    selectMode,
    isOpen,
    isSaving,
    saveFailed,
    close,
    confirm,
  } = appearance;
  const { height } = useWindowDimensions();

  return (
    <BottomSheet isOpen={isOpen} onClose={close}>
      <ScrollView
        style={{ maxHeight: height * 0.75 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-space-xs">
          <Text accessibilityRole="header" className="flex-1 type-title text-foreground">
            {messages.appearance}
          </Text>
          <DisplayModeToggle mode={preference.mode} disabled={isSaving} onChange={selectMode} />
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
        <View className="mt-space-lg">
          <SameHeightPanes
            active={tab}
            panes={[
              { value: "colors", content: <AppearanceColors appearance={appearance} /> },
              {
                value: "sizes",
                content: (
                  <AppearanceSizes sizes={sizes} onSelect={selectSize} disabled={isSaving} />
                ),
              },
            ]}
          />
        </View>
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
