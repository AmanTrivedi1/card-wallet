import { useEvent } from "expo";
import { useIsFocused } from "expo-router";
import { useLaunchVideo } from "@/features/auth/hooks/use-launch-video";

const mockPlayer = {
  loop: false,
  muted: false,
  status: "loading",
  play: jest.fn(),
  pause: jest.fn(),
  replaceAsync: jest.fn(async () => undefined),
};
let mockState: unknown[] = [];
let mockSlot = 0;

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useEffect: (effect: () => void) => effect(),
  useState: (initial: unknown) => {
    const slot = mockSlot++ % 2;
    if (!(slot in mockState)) mockState[slot] = initial;
    return [
      mockState[slot],
      (next: unknown) => {
        mockState[slot] = typeof next === "function" ? next(mockState[slot]) : next;
      },
    ];
  },
}));
jest.useFakeTimers();
jest.mock("expo", () => ({ useEvent: jest.fn() }));
jest.mock("expo-router", () => ({ useIsFocused: jest.fn() }));
jest.mock("expo-video", () => ({
  useVideoPlayer: (_source: unknown, setup: (player: typeof mockPlayer) => void) => {
    setup(mockPlayer);
    return mockPlayer;
  },
}));
jest.mock("@/lib/env", () => ({
  env: { EXPO_PUBLIC_SUPABASE_URL: "https://project.example" },
}));

const useVideo = (status = "readyToPlay") => {
  jest.mocked(useEvent).mockReturnValue({ status });
  return useLaunchVideo();
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.clearAllTimers();
  mockState = [];
  mockSlot = 0;
  jest.mocked(useIsFocused).mockReturnValue(true);
});

it("starts by itself, in a loop and without sound", () => {
  useVideo();
  expect(mockPlayer.play).toHaveBeenCalled();
  expect(mockPlayer).toMatchObject({ loop: true, muted: true });
});

it("turns the sound on and off", () => {
  useVideo().toggleSound();
  expect(useVideo().isMuted).toBe(false);
  expect(mockPlayer.muted).toBe(false);
  useVideo().toggleSound();
  useVideo();
  expect(mockPlayer.muted).toBe(true);
});

it("stays hidden until its first picture, and again when it fails", () => {
  expect(useVideo().isShown).toBe(false);
  useVideo().onStart();
  expect(useVideo().isShown).toBe(true);
  expect(useVideo("error").isShown).toBe(false);
});

it("pauses behind another screen", () => {
  jest.mocked(useIsFocused).mockReturnValue(false);
  useVideo();
  expect(mockPlayer.pause).toHaveBeenCalled();
  expect(mockPlayer.play).not.toHaveBeenCalled();
});

it("tries again by itself after a failure, but not behind another screen", async () => {
  useVideo("error");
  expect(mockPlayer.replaceAsync).not.toHaveBeenCalled();
  mockPlayer.play.mockClear();
  await jest.advanceTimersByTimeAsync(5000);
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(1);
  expect(mockPlayer.play).toHaveBeenCalledTimes(1);

  jest.mocked(useIsFocused).mockReturnValue(false);
  useVideo("error");
  await jest.advanceTimersByTimeAsync(5000);
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(1);
});
