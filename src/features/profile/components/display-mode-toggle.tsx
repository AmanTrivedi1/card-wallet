import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { Pressable, View } from "react-native";
import { Moon, Sun } from "lucide-react-native";
import { TOGGLE_SLIDE_MS } from "@/theme/motion";
import type { ThemeMode } from "@/theme/theme.types";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import Animated, { LinearTransition } from "react-native-reanimated";
import { PROFILE_MESSAGES as messages } from "@/features/profile/profile.messages";

const SLIDE = LinearTransition.duration(TOGGLE_SLIDE_MS);

type DisplayModeToggleProps = {
  mode: ThemeMode;
  disabled: boolean;
  onChange: (mode: ThemeMode) => void;
};

export function DisplayModeToggle({ mode, disabled, onChange }: DisplayModeToggleProps) {
  const { colors } = useTheme();
  const isDark = mode === "dark";
  const Icon = isDark ? Moon : Sun;

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={messages.darkMode}
      accessibilityState={{ checked: isDark, disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={() => onChange(isDark ? "light" : "dark")}
      className={cn(
        "h-9 w-16 justify-center rounded-full bg-track-strong p-space-2xs active:opacity-70",
        isDark ? "items-end" : "items-start",
      )}
    >
      <Animated.View layout={SLIDE}>
        <View className="size-7 items-center justify-center rounded-full bg-accent">
          <Icon
            color={colors.accentForeground}
            size={ICON_SIZE.sm}
            strokeWidth={ICON_STROKE.line}
          />
        </View>
      </Animated.View>
    </Pressable>
  );
}
