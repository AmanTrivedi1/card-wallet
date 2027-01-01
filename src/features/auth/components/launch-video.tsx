import { View } from "react-native";
import { VideoView } from "expo-video";
import type { PropsWithChildren } from "react";
import { VIDEO_FADE_MS } from "@/theme/motion";
import { Volume2, VolumeX } from "lucide-react-native";
import { IconButton } from "@/components/ui/icon-button";
import Animated, { FadeOut } from "react-native-reanimated";
import { INTRO_MESSAGES } from "@/features/auth/auth.messages";
import { useLaunchVideo } from "@/features/auth/hooks/use-launch-video";

export function LaunchVideo({ children }: PropsWithChildren) {
  const { player, isMuted, isShown, onStart, toggleSound } = useLaunchVideo();

  return (
    <View className="flex-1">
      <VideoView
        accessible={false}
        contentFit="contain"
        nativeControls={false}
        onFirstFrameRender={onStart}
        player={player}
        style={{ flex: 1 }}
        surfaceType="textureView"
      />
      {isShown ? (
        <IconButton
          icon={isMuted ? VolumeX : Volume2}
          label={isMuted ? INTRO_MESSAGES.soundOn : INTRO_MESSAGES.soundOff}
          variant="square"
          className="absolute top-0 right-screen"
          onPress={toggleSound}
        />
      ) : (
        <Animated.View
          exiting={FadeOut.duration(VIDEO_FADE_MS)}
          className="absolute inset-0 bg-background"
        >
          {children}
        </Animated.View>
      )}
    </View>
  );
}
