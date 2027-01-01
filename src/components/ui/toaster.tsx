import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { CircleCheck } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { toast, useToastManager } from "@/lib/toast";
import { TOAST_DELAY_MS, TOAST_SLIDE_MS } from "@/theme/motion";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { SlideInUp, SlideOutUp } from "react-native-reanimated";

const SLIDE_IN = SlideInUp.delay(TOAST_DELAY_MS).duration(TOAST_SLIDE_MS);
const SLIDE_OUT = SlideOutUp.duration(TOAST_SLIDE_MS);

export function Toaster() {
  const { toasts } = useToastManager();
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      accessibilityLiveRegion="polite"
      className="absolute inset-x-screen pt-screen-top"
      style={{ top }}
    >
      {toasts.map(({ id, title, action }) => (
        <Animated.View
          key={id}
          pointerEvents={action ? "auto" : "none"}
          entering={SLIDE_IN}
          exiting={SLIDE_OUT}
        >
          <View className="min-h-button flex-row items-center gap-space-sm rounded-md bg-toast px-space-md py-space-xs shadow-md">
            <CircleCheck color={colors.toastForeground} size={ICON_SIZE.lg} />
            <Text className="flex-1 type-strong text-toast-foreground">{title}</Text>
            {action ? (
              <Pressable
                accessibilityRole="button"
                className="min-h-touch min-w-touch items-center justify-center active:opacity-70"
                onPress={() => {
                  toast.close();
                  action.onPress();
                }}
              >
                <Text className="type-strong text-toast-foreground underline">{action.label}</Text>
              </Pressable>
            ) : null}
          </View>
        </Animated.View>
      ))}
    </View>
  );
}
