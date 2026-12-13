import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Height of the floating tab bar, without the safe-area inset. Tab screens pad by this. */
export const TAB_BAR_HEIGHT = 68;

/**
 * Floating bottom tab bar (designs 11 and 12). Each screen gives its label
 * (`title`) and icon (`tabBarIcon`) in its Tabs.Screen options.
 */
export function TabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="absolute right-5 left-5 flex-row rounded-2xl border border-border-strong bg-card shadow-card"
      style={{ bottom: Math.max(insets.bottom, 12) + 8, height: TAB_BAR_HEIGHT }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key]!;
        const isFocused = state.index === index;
        const label = options.title ?? route.name;

        const onPress = () => {
          if (!isFocused) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityLabel={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            onPress={onPress}
            className="flex-1 items-center justify-center gap-1 active:opacity-70"
          >
            {options.tabBarIcon?.({
              focused: isFocused,
              color: isFocused ? COLORS.accent : COLORS.mutedForeground,
              size: 22,
            })}
            <Text
              className={cn(
                "font-body text-2xs",
                isFocused ? "font-body-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
