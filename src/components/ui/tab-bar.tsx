import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

export const TAB_BAR_HEIGHT = 68;

/**
 * Fixed bottom tab bar. Each screen gives its label
 * (`title`) and icon (`tabBarIcon`) in its Tabs.Screen options.
 */
export function TabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="absolute inset-x-0 bottom-0 flex-row border-t border-border bg-card"
      style={{
        height: TAB_BAR_HEIGHT + insets.bottom,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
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
              color: isFocused ? colors.accent : colors.mutedForeground,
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
