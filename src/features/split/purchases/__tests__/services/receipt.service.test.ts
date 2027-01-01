import {
  clearSharedPayloads,
  getResolvedSharedPayloadsAsync,
  getSharedPayloads,
} from "expo-sharing";
import {
  hasSharedReceipt,
  readSharedReceipt,
} from "@/features/split/purchases/services/receipt.service";

const mockReadImage = jest.fn();
jest.mock("expo", () => ({
  requireOptionalNativeModule: () => ({ readImage: (uri: string) => mockReadImage(uri) }),
}));
jest.mock("expo-sharing", () => ({
  clearSharedPayloads: jest.fn(),
  getResolvedSharedPayloadsAsync: jest.fn(),
  getSharedPayloads: jest.fn(),
}));

const share = (...payloads: object[]) =>
  jest.mocked(getResolvedSharedPayloadsAsync).mockResolvedValueOnce(payloads as never);

beforeEach(() => jest.clearAllMocks());
afterEach(() => expect(clearSharedPayloads).toHaveBeenCalledTimes(1));

it("reads the picture, not the caption an app sends with it", async () => {
  share(
    { shareType: "text", value: "Sent with a payment app" },
    { contentType: "image", contentUri: "file:///receipt.png" },
  );
  mockReadImage.mockResolvedValueOnce([
    { text: "Paid to", bounds: { height: 30 } },
    { text: "Test Cafe", bounds: null },
  ]);
  await expect(readSharedReceipt()).resolves.toEqual([
    { text: "Paid to", height: 30 },
    { text: "Test Cafe", height: 0 },
  ]);
  expect(mockReadImage).toHaveBeenCalledWith("file:///receipt.png");
});

it("reads shared text", async () => {
  share({ shareType: "text", value: "Paid ₹20\nto Test Cafe" });
  await expect(readSharedReceipt()).resolves.toHaveLength(2);
});

it("finds no text when the share is missing", async () => {
  share();
  await expect(readSharedReceipt()).resolves.toEqual([{ text: "", height: 0 }]);
});

it("still removes the picture when reading fails", async () => {
  share({ contentType: "image", contentUri: "file:///broken.png" });
  mockReadImage.mockRejectedValueOnce(new Error("broken"));
  await expect(readSharedReceipt()).resolves.toEqual([]);
});

it("never starts a second reading while one is running", async () => {
  jest.mocked(getSharedPayloads).mockReturnValue([{}] as never);
  share({ shareType: "text", value: "Paid ₹20" });
  expect(hasSharedReceipt()).toBe(true);
  const reading = readSharedReceipt();
  expect(hasSharedReceipt()).toBe(false);
  await reading;
  jest.mocked(getSharedPayloads).mockReturnValue([]);
  expect(hasSharedReceipt()).toBe(false);
});
