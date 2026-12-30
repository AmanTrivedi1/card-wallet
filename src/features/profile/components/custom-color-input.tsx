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
  const colorHint = original === colors.accent ? messages.exactColor : messages.adjustedColor;
  const hint = invalid ? messages.invalidColor : original ? colorHint : null;

  return (
    <View className="gap-space-xs">
      <View className="flex-row items-center justify-between gap-space-sm">
        <FieldLabel label={messages.customColor} />
        <Text
          accessibilityLiveRegion="polite"
          className={cn(
            "shrink text-right type-caption",
            invalid ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {hint}
        </Text>
      </View>
      <View className="justify-center">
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
            className="absolute left-3 size-8 items-center justify-center rounded-full border border-border-strong"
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
            className="absolute right-space-3xs"
            onPress={() => onChange("")}
          />
        ) : null}
      </View>
    </View>
  );
}
