import { cn } from "@/utils/cn";
import type { ReactNode } from "react";
import { useTheme } from "@/theme/use-theme";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { Pressable, Switch, Text, View } from "react-native";
import { Check, ChevronRight, ExternalLink } from "lucide-react-native";

const TONE_CLASSES = {
  default: "text-foreground",
  warning: "text-warning",
  destructive: "text-destructive",
  success: "text-success",
  muted: "text-muted-foreground",
} as const;

export type SettingsRowProps = {
  label: string;
  value?: string;
  description?: string;
  tone?: keyof typeof TONE_CLASSES;
  descriptionTone?: keyof typeof TONE_CLASSES;
  isOn?: boolean;
  isSelected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  hasDivider?: boolean;
  opensBrowser?: boolean;
  picture?: ReactNode;
  action?: ReactNode;
};

export function SettingsRow({
  label,
  value,
  description,
  tone = "default",
  descriptionTone = "muted",
  isOn,
  isSelected,
  disabled = false,
  onPress,
  hasDivider = false,
  opensBrowser = false,
  picture,
  action,
}: SettingsRowProps) {
  const { colors } = useTheme();
  const isSwitch = isOn !== undefined;
  const isChoice = isSelected !== undefined;
  const role = isSwitch ? "switch" : isChoice ? "radio" : opensBrowser ? "link" : "button";
  const OpenIcon = opensBrowser ? ExternalLink : ChevronRight;
  const content = (
    <>
      {picture}
      <View className="min-w-0 flex-1 gap-space-3xs">
        <Text className={cn("type-body", TONE_CLASSES[tone])}>{label}</Text>
        {description ? (
          <Text className={cn("type-caption", TONE_CLASSES[descriptionTone])}>{description}</Text>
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
      ) : isChoice ? (
        isSelected && (
          <Check color={colors.accent} size={ICON_SIZE.lg} strokeWidth={ICON_STROKE.tick} />
        )
      ) : onPress && !action ? (
        <OpenIcon color={colors.mutedForeground} size={ICON_SIZE.md} />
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
      accessibilityRole={role}
      accessibilityState={{ checked: isSwitch ? isOn : isSelected, disabled }}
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
