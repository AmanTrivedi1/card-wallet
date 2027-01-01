import { useEvent } from "expo";
import { env } from "@/lib/env";
import { useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import { useVideoPlayer, type VideoPlayer } from "expo-video";

const LAUNCH_VIDEO = {
  uri: `${env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/public/launch-video/launch-video.mp4`,
  useCaching: true,
};

const RETRY_MS = 5000;

function setMuted(player: VideoPlayer, isMuted: boolean) {
  player.muted = isMuted;
}

export function useLaunchVideo() {
  const isFocused = useIsFocused();
  const [isMuted, setIsMuted] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const player = useVideoPlayer(LAUNCH_VIDEO, (created) => {
    created.loop = true;
    created.muted = true;
  });
  const { status } = useEvent(player, "statusChange", { status: player.status });

  useEffect(() => {
    if (isFocused) player.play();
    else player.pause();
  }, [isFocused, player]);

  useEffect(() => {
    setMuted(player, isMuted);
  }, [isMuted, player]);

  useEffect(() => {
    if (!isFocused || status !== "error") return;
    const timeout = setTimeout(() => {
      setHasStarted(false);
      player
        .replaceAsync(LAUNCH_VIDEO)
        .then(() => player.play())
        .catch(() => undefined);
    }, RETRY_MS);
    return () => clearTimeout(timeout);
  }, [isFocused, status, player]);

  return {
    player,
    isMuted,
    isShown: hasStarted && status !== "error",
    onStart: () => setHasStarted(true),
    toggleSound: () => setIsMuted((current) => !current),
  };
}
