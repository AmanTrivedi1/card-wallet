import { Platform } from "react-native";
import manager, { NfcTech } from "react-native-nfc-manager";
import { getCardReader } from "@/features/cards/nfc/nfc-reader";

jest.mock("react-native-nfc-manager", () => ({
  __esModule: true,
  default: {
    start: jest.fn(),
    isSupported: jest.fn(),
    isEnabled: jest.fn(),
    requestTechnology: jest.fn(),
    cancelTechnologyRequest: jest.fn(),
    goToNfcSetting: jest.fn(),
    isoDepHandler: { transceive: jest.fn() },
  },
  NfcTech: { IsoDep: "IsoDep" },
  NfcAdapter: { FLAG_READER_NFC_A: 1, FLAG_READER_NFC_B: 2, FLAG_READER_SKIP_NDEF_CHECK: 128 },
}));

const nfc = jest.mocked(manager);
const original = Platform.OS;

beforeEach(() => {
  jest.resetAllMocks();
  Object.defineProperty(Platform, "OS", { configurable: true, value: "android" });
  nfc.isSupported.mockResolvedValue(true);
  nfc.isEnabled.mockResolvedValue(true);
});

afterEach(() => {
  Object.defineProperty(Platform, "OS", { configurable: true, value: original });
});

it("leaves unsupported phones on manual entry", async () => {
  nfc.isSupported.mockResolvedValue(false);
  expect(await getCardReader()).toBeNull();
  expect(nfc.start).not.toHaveBeenCalled();
});

it("offers settings without starting a session when NFC is off", async () => {
  nfc.isEnabled.mockResolvedValue(false);
  const reader = await getCardReader();
  expect(await reader!.scan(new AbortController().signal)).toBeNull();
  expect(nfc.requestTechnology).not.toHaveBeenCalled();
  await reader!.openSettings();
  expect(nfc.goToNfcSetting).toHaveBeenCalledTimes(1);
});

it("cancels on dismiss and ignores a late connection", async () => {
  const reader = await getCardReader();
  const session = new AbortController();
  nfc.requestTechnology.mockImplementation(async () => {
    session.abort();
    return NfcTech.IsoDep;
  });
  await expect(reader!.scan(session.signal)).rejects.toThrow();
  expect(nfc.cancelTechnologyRequest).toHaveBeenCalledTimes(1);
  expect(nfc.isoDepHandler.transceive).not.toHaveBeenCalled();
});

it("releases the reader after a failed connection", async () => {
  const reader = await getCardReader();
  nfc.requestTechnology.mockRejectedValue(new Error("Lost connection"));
  await expect(reader!.scan(new AbortController().signal)).rejects.toThrow();
  expect(nfc.cancelTechnologyRequest).toHaveBeenCalledTimes(1);
});
