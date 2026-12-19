import { Flashlight, X } from "lucide-react-native";
import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { useTheme } from "@/theme/use-theme";
import { CAMERA_MESSAGES } from "./camera.messages";
import { CardCameraView, type CameraHandle } from "./card-camera-view";
import type { CardCamera } from "./use-card-camera";

export type CardCameraScreenProps = { camera: CardCamera };

export function CardCameraScreen({ camera }: CardCameraScreenProps) {
  useSensitiveScreen();
  const { colors } = useTheme();
  const view = useRef<CameraHandle>(null);
  const [hasFlash, setHasFlash] = useState(false);
  const [torch, setTorch] = useState(false);
  const busy = camera.state !== "ready";
  if (!CardCameraView) return null;

  return (
    <SafeAreaView className="flex-1 bg-background px-5 pb-4">
      <View className="mt-3 flex-row justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={CAMERA_MESSAGES.close}
          onPress={camera.close}
          className="size-12 items-center justify-center rounded-md border border-border bg-card"
        >
          <X size={22} color={colors.foreground} />
        </Pressable>
        {hasFlash && (
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: torch }}
            accessibilityLabel={CAMERA_MESSAGES.torch}
            onPress={() => setTorch(!torch)}
            className="size-12 items-center justify-center rounded-md border border-border bg-card"
          >
            <Flashlight size={22} color={torch ? colors.primary : colors.foreground} />
          </Pressable>
        )}
      </View>
      <View className="flex-1 items-center justify-evenly">
        <View className="gap-3">
          <Text className="text-center font-display text-display-md text-foreground">
            {CAMERA_MESSAGES.title}
            <Text className="font-display-italic text-accent">{CAMERA_MESSAGES.accent}</Text>
          </Text>
          <Text className="text-center font-body text-md text-muted-foreground">
            {CAMERA_MESSAGES.help}
          </Text>
        </View>
        <View
          className="w-full max-w-md overflow-hidden rounded-xl border-2 border-accent"
          style={{ aspectRatio: 1.586 }}
        >
          <CardCameraView
            ref={view}
            style={{ flex: 1 }}
            torch={torch}
            onUnavailable={camera.unavailable}
            onReady={({ nativeEvent }) => {
              setHasFlash(nativeEvent.hasFlash);
              camera.ready();
            }}
          />
        </View>
        <Text
          accessibilityLiveRegion="polite"
          className="text-center font-body text-md text-muted-foreground"
        >
          {camera.state === "reading" ? CAMERA_MESSAGES.reading : CAMERA_MESSAGES.hint}
        </Text>
      </View>
      <Pressable
        accessibilityLabel={CAMERA_MESSAGES.shutter}
        accessibilityRole="button"
        accessibilityState={{ busy, disabled: busy }}
        disabled={busy}
        onPress={() => camera.capture(view.current)}
        className="mb-4 size-20 items-center justify-center self-center rounded-full border-4 border-foreground active:opacity-70"
      >
        {busy ? (
          <ActivityIndicator color={colors.foreground} />
        ) : (
          <View className="size-16 rounded-full bg-foreground" />
        )}
      </Pressable>
      <Button title={CAMERA_MESSAGES.manual} onPress={camera.close} variant="link" />
    </SafeAreaView>
  );
}
