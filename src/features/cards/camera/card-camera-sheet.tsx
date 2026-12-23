import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Camera, X } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { CAMERA_MESSAGES } from "./camera.messages";
import type { CardCamera } from "./use-card-camera";
import { Pressable, Text, View } from "react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";

export type CardCameraSheetProps = { camera: CardCamera };

export function CardCameraSheet({ camera }: CardCameraSheetProps) {
  const { colors } = useTheme();
  const { state, close, proceed } = camera;
  if (
    state !== "permission" &&
    state !== "blocked" &&
    state !== "failed" &&
    state !== "unavailable"
  ) {
    return null;
  }

  const { title, message } = CAMERA_MESSAGES[state];
  const action =
    state === "permission"
      ? CAMERA_MESSAGES.continue
      : state === "blocked"
        ? CAMERA_MESSAGES.settings
        : CAMERA_MESSAGES.retry;
  return (
    <BottomSheet isOpen onClose={close}>
      <View className="flex-row items-center justify-between">
        <View className="size-14 items-center justify-center rounded-lg bg-accent/10">
          <Camera size={ICON_SIZE.badge} color={colors.primary} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={CAMERA_MESSAGES.close}
          onPress={close}
          className="size-touch items-center justify-center"
        >
          <X color={colors.foreground} size={ICON_SIZE.xxl} />
        </Pressable>
      </View>
      <Text accessibilityRole="header" className="mt-space-lg type-title text-foreground">
        {title}
      </Text>
      <Text className="mt-space-sm mb-space-2xl type-body text-muted-foreground">{message}</Text>
      <Button title={action} onPress={proceed} />
      <Button
        className="mt-space-sm"
        variant="secondary"
        title={CAMERA_MESSAGES.manual}
        onPress={close}
      />
    </BottomSheet>
  );
}
