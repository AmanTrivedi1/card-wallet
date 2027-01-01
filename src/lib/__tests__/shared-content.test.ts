import { AppState } from "react-native";
import { readSharedContent, useSharedContent } from "@/lib/shared-content";
import {
  clearSharedPayloads,
  getResolvedSharedPayloadsAsync,
  getSharedPayloads,
} from "expo-sharing";

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useEffect: (effect: () => void) => effect(),
  useEffectEvent: (event: () => void) => event,
}));
jest.mock("react-native", () => ({
  AppState: { addEventListener: jest.fn(() => ({ remove: jest.fn() })) },
}));
jest.mock("expo-sharing", () => ({
  clearSharedPayloads: jest.fn(),
  getResolvedSharedPayloadsAsync: jest.fn(async () => []),
  getSharedPayloads: jest.fn(),
}));

const openFile = jest.fn();
const openReceipt = jest.fn();
const share = (...shareTypes: string[]) =>
  jest
    .mocked(getSharedPayloads)
    .mockReturnValue(shareTypes.map((shareType) => ({ shareType })) as never);

function useBoth(isUnlocked = true) {
  useSharedContent("file", isUnlocked, openFile);
  useSharedContent("pictureOrText", isUnlocked, openReceipt);
}

beforeEach(() => {
  jest.clearAllMocks();
  share();
});

it.each([
  ["file", 1, 0],
  ["image", 0, 1],
  ["text", 0, 1],
])("opens a shared %s in the right place", (shareType, files, receipts) => {
  share(shareType);
  useBoth();
  expect(openFile).toHaveBeenCalledTimes(files);
  expect(openReceipt).toHaveBeenCalledTimes(receipts);
});

it("opens something shared while the app was open", () => {
  useSharedContent("file", true, openFile);
  expect(openFile).not.toHaveBeenCalled();
  share("file");
  jest.mocked(AppState.addEventListener).mock.lastCall?.[1]("active");
  expect(openFile).toHaveBeenCalledTimes(1);
});

it("waits for the unlock", () => {
  share("file");
  useBoth(false);
  expect(openFile).not.toHaveBeenCalled();
});

it("doesn't open the same share again while it is being read", async () => {
  share("file");
  const reading = readSharedContent(async () => "read");
  useBoth();
  expect(openFile).not.toHaveBeenCalled();
  await expect(reading).resolves.toBe("read");
});

it("deletes the shared copy even when reading fails", async () => {
  jest.mocked(getResolvedSharedPayloadsAsync).mockRejectedValueOnce(new Error("broken"));
  await expect(readSharedContent(async () => "read")).rejects.toThrow("broken");
  expect(clearSharedPayloads).toHaveBeenCalledTimes(1);
});
