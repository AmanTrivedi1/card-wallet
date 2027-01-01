import { cn } from "@/utils/cn";
import type { ReactNode } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Switch, Text, View } from "react-native";

export type SettingsRowProps = {
  label: string;
  value?: string;
  description?: string;
  isOn?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  hasDivider?: boolean;
  picture?: ReactNode;
  action?: ReactNode;
};

export function SettingsRow({
  label,
  value,
  description,
  isOn,
  disabled = false,
  onPress,
  hasDivider = false,
  picture,
  action,
}: SettingsRowProps) {
  const { colors } = useTheme();
  const isSwitch = isOn !== undefined;
  const content = (
    <>
      {picture}
      <View className="min-w-0 flex-1 gap-space-3xs">
        <Text className="type-body text-foreground">{label}</Text>
        {description ? (
          <Text className="type-caption text-muted-foreground">{description}</Text>
        ) : null}
      </View>
      {value ? <Text className="type-description text-muted-foreground">{value}</Text> : null}
      {isSwitch ? (
        <View pointerEvents="none" importantForAccessibility="no-hide-descendants">
          <Switch
            value={isOn}
            thumbColor={isOn ? colors.accent : colors.mutedForeground}
            trackColor={{ true: colors.trackStrong, false: colors.track }}
          />
        </View>
      ) : onPress ? (
        <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} />
      ) : null}
      {action}
    </>
  );
  const className = cn(
    "min-h-row flex-row items-center gap-space-sm px-space-lg",
    description && "py-space-sm",
    hasDivider && "border-t border-border",
  );

  return onPress ? (
    <Pressable
      accessibilityRole={isSwitch ? "switch" : "button"}
      accessibilityState={isSwitch ? { checked: isOn, disabled } : { disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(className, "active:bg-raised")}
    >
      {content}
    </Pressable>
  ) : (
    <View className={className}>{content}</View>
  );
}
