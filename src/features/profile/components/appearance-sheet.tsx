import { Check, Moon, Sun, X } from "lucide-react-native";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import type { useAppearance } from "@/features/profile/hooks/use-appearance";
import { PROFILE_MESSAGES as messages } from "@/features/profile/profile.messages";
import { ACCENT_COLORS } from "@/theme/colors";
import { THEME_ACCENTS, THEME_MODES } from "@/theme/theme.types";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

type AppearanceSheetProps = { appearance: ReturnType<typeof useAppearance> };

export function AppearanceSheet({ appearance }: AppearanceSheetProps) {
  const { preference, preview, isOpen, isSaving, saveFailed, close, confirm } = appearance;
  const { height } = useWindowDimensions();
  const { colors } = useTheme();
  return (
    <BottomSheet isOpen={isOpen} onClose={close}>
      <ScrollView
        style={{ maxHeight: height * 0.75 }}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between">
          <Text className="font-display text-display-sm tracking-display text-foreground">
            {messages.appearance}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={messages.closeAppearance}
            disabled={isSaving}
            onPress={close}
            className="size-12 items-center justify-center active:opacity-70"
          >
            <X color={colors.foreground} size={24} />
          </Pressable>
        </View>
        <FieldLabel className="mt-5 mb-3" label={messages.displayMode} />
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={messages.displayMode}
          className="flex-row gap-3"
        >
          {THEME_MODES.map((mode) => {
            const selected = mode === preference.mode;
            const Icon = mode === "light" ? Sun : Moon;
            return (
              <Pressable
                key={mode}
                accessibilityRole="radio"
                accessibilityLabel={messages.modes[mode]}
                accessibilityState={{ checked: selected }}
                disabled={isSaving}
                onPress={() => preview({ ...preference, mode })}
                className={cn(
                  "flex-1 items-center gap-2 rounded-lg border-2 py-4 active:opacity-70",
                  selected ? "border-accent bg-accent/10" : "border-border bg-muted",
                )}
              >
                <Icon
                  color={selected ? colors.accent : colors.foreground}
                  size={26}
                  strokeWidth={1.8}
                />
                <Text className="font-body-semibold text-md text-foreground">
                  {messages.modes[mode]}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <FieldLabel className="mt-6 mb-3" label={messages.accentColor} />
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={messages.accentColor}
          className="flex-row flex-wrap gap-y-3"
        >
          {THEME_ACCENTS.map((accent) => {
            const selected = accent === preference.accent;
            return (
              <Pressable
                key={accent}
                accessibilityRole="radio"
                accessibilityLabel={messages.accents[accent]}
                accessibilityState={{ checked: selected }}
                disabled={isSaving}
                onPress={() => preview({ ...preference, accent })}
                className="w-1/5 items-center gap-1 active:opacity-70"
              >
                <View
                  className={cn(
                    "size-12 items-center justify-center rounded-full border-2",
                    selected ? "border-accent" : "border-transparent",
                  )}
                >
                  <View
                    className="size-9 items-center justify-center rounded-full"
                    style={{ backgroundColor: ACCENT_COLORS[preference.mode][accent] }}
                  >
                    {selected ? (
                      <Check color={colors.accentForeground} size={20} strokeWidth={2.5} />
                    ) : null}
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
          })}
        </View>
        {saveFailed ? (
          <Text
            accessibilityRole="alert"
            className="mt-4 text-center font-body text-sm text-destructive"
          >
            {messages.saveAppearanceFailed}
          </Text>
        ) : null}
        <Button className="mt-7" title={messages.done} onPress={confirm} loading={isSaving} />
      </ScrollView>
    </BottomSheet>
  );
}
