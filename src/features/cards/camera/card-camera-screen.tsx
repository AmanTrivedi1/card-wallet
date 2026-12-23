import { useRef, useState } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Flashlight, X } from "lucide-react-native";
import { CAMERA_MESSAGES } from "./camera.messages";
import type { CardCamera } from "./use-card-camera";
import { AccentText } from "@/components/ui/accent-text";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { CardCameraView, type CameraHandle } from "./card-camera-view";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

export type CardCameraScreenProps = { camera: CardCamera };

const CARD_ASPECT_RATIO = 1.586;
const SCAN_MODES = [
  { value: "horizontal", label: CAMERA_MESSAGES.horizontal },
  { value: "vertical", label: CAMERA_MESSAGES.vertical },
] as const;

export function CardCameraScreen({ camera }: CardCameraScreenProps) {
  useSensitiveScreen();
  const { colors } = useTheme();
  const view = useRef<CameraHandle>(null);
  const [hasFlash, setHasFlash] = useState(false);
  const [torch, setTorch] = useState(false);
  const [supportsLayout, setSupportsLayout] = useState(false);
  const [space, setSpace] = useState({ width: 0, height: 0 });
  const vertical = camera.scanMode === "vertical";
  const aspectRatio = vertical ? 1 / CARD_ASPECT_RATIO : CARD_ASPECT_RATIO;
  const frameWidth = Math.min(space.width, space.height * aspectRatio);
  const busy = camera.state !== "ready";
  if (!CardCameraView) return null;

  return (
    <SafeAreaView className="flex-1 bg-background px-space-lg pb-space-md">
      <View className="mt-space-sm flex-row justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={CAMERA_MESSAGES.close}
          onPress={camera.close}
          className="size-touch items-center justify-center rounded-md border border-border bg-card"
        >
          <X size={ICON_SIZE.xl} color={colors.foreground} />
        </Pressable>
        {hasFlash && (
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: torch }}
            accessibilityLabel={CAMERA_MESSAGES.torch}
            onPress={() => setTorch(!torch)}
            className="size-touch items-center justify-center rounded-md border border-border bg-card"
          >
            <Flashlight size={ICON_SIZE.xl} color={torch ? colors.primary : colors.foreground} />
          </Pressable>
        )}
      </View>
      <View className="my-space-sm flex-1 items-center gap-space-sm">
        <View className="gap-space-xs">
          <Text accessibilityRole="header" className="text-center type-title-lg text-foreground">
            {CAMERA_MESSAGES.title}
            <AccentText>{CAMERA_MESSAGES.accent}</AccentText>
          </Text>
          <Text className="text-center type-body text-muted-foreground">
            {vertical ? CAMERA_MESSAGES.verticalHelp : CAMERA_MESSAGES.help}
          </Text>
        </View>
        {supportsLayout && (
          <SegmentedControl
            className="w-full max-w-md"
            segments={SCAN_MODES}
            value={camera.scanMode}
            onChange={camera.selectMode}
          />
        )}
        <View
          className="w-full max-w-md flex-1 items-center justify-center"
          onLayout={({ nativeEvent }) => setSpace(nativeEvent.layout)}
        >
          {frameWidth > 0 && (
            <View
              className="overflow-hidden rounded-xl border-2 border-accent"
              style={{ aspectRatio, width: frameWidth }}
            >
              <CardCameraView
                key={camera.scanMode}
                ref={view}
                style={{ flex: 1 }}
                torch={torch}
                onUnavailable={camera.unavailable}
                onReady={({ nativeEvent }) => {
                  setHasFlash(nativeEvent.hasFlash);
                  setSupportsLayout(typeof view.current?.readWithLayout === "function");
                  camera.ready();
                }}
              />
            </View>
          )}
        </View>
        <Text
          accessibilityLiveRegion="polite"
          className="text-center type-body text-muted-foreground"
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
        className="mb-space-md size-20 items-center justify-center self-center rounded-full border-4 border-foreground active:opacity-70"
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
