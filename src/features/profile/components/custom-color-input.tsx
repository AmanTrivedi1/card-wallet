import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { Input } from "@/components/ui/input";
import { Check, X } from "lucide-react-native";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { IconButton } from "@/components/ui/icon-button";
import { FieldLabel } from "@/components/ui/field-label";
import { readableText } from "@/theme/utils/custom-color";
import { PROFILE_MESSAGES as messages } from "@/features/profile/profile.messages";

type CustomColorInputProps = {
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  disabled: boolean;
};

export function CustomColorInput({ value, onChange, invalid, disabled }: CustomColorInputProps) {
  const { colors, preference } = useTheme();
  const original = invalid ? undefined : preference.customColor;
  const adjusted = original && original !== colors.accent;

  return (
    <View className="mt-space-xl">
      <FieldLabel label={messages.customColor} className="mb-space-sm" />
      <View className="relative">
        <Input
          accessibilityLabel={messages.customColor}
          autoCapitalize="characters"
          autoCorrect={false}
          spellCheck={false}
          editable={!disabled}
          placeholder={messages.customPlaceholder}
          value={value}
          onChangeText={onChange}
          returnKeyType="done"
          className={cn(
            "bg-input pr-field-icon",
            original && "border-accent pl-field-icon",
            invalid && "border-destructive focus:border-destructive",
          )}
        />
        {original ? (
          <View
            pointerEvents="none"
            className="absolute top-2.5 left-3 size-8 items-center justify-center rounded-full border border-border-strong"
            style={{ backgroundColor: original }}
          >
            <Check
              color={readableText(original)}
              size={ICON_SIZE.md}
              strokeWidth={ICON_STROKE.tick}
            />
          </View>
        ) : null}
        {value ? (
          <IconButton
            icon={X}
            label={messages.clearColor}
            color={colors.mutedForeground}
            disabled={disabled}
            size="sm"
            className="absolute top-space-3xs right-space-3xs"
            onPress={() => onChange("")}
          />
        ) : null}
      </View>
      {invalid ? (
        <Text
          accessibilityLiveRegion="polite"
          className="mt-space-xs type-caption text-destructive"
        >
          {messages.invalidColor}
        </Text>
      ) : original ? (
        <View className="mt-space-xs flex-row items-center gap-space-xs">
          {adjusted ? <View className="size-3 rounded-full bg-accent" /> : null}
          <Text accessibilityLiveRegion="polite" className="type-caption text-muted-foreground">
            {adjusted ? messages.adjustedColor : messages.exactColor}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
