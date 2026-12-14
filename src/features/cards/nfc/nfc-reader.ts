import { Platform } from "react-native";
import { readCard } from "./emv-reader";

export async function getCardReader() {
  if (Platform.OS !== "android") {
    return null;
  }

  const { default: manager, NfcTech, NfcAdapter } =
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- Load NFC only on Android.
    require("react-native-nfc-manager") as typeof import("react-native-nfc-manager");

  if (!(await manager.isSupported())) {
    return null;
  }

  await manager.start();

  return {
    openSettings: () => manager.goToNfcSetting(),

    async scan(signal: AbortSignal) {
      const enabled = await manager.isEnabled();

      if (!enabled || signal.aborted) {
        return null;
      }

      const stop = () => manager.cancelTechnologyRequest({ delayMsAndroid: 0 });
      const cancel = () => {
        void stop();
      };

      signal.addEventListener("abort", cancel);

      try {
        await manager.requestTechnology(NfcTech.IsoDep, {
          isReaderModeEnabled: true,
          readerModeFlags:
            NfcAdapter.FLAG_READER_NFC_A |
            NfcAdapter.FLAG_READER_NFC_B |
            NfcAdapter.FLAG_READER_SKIP_NDEF_CHECK,
        });

        return await readCard((command) => {
          if (signal.aborted) {
            throw new Error("Cancelled");
          }

          return manager.isoDepHandler.transceive(command);
        });
      } finally {
        signal.removeEventListener("abort", cancel);

        if (!signal.aborted) {
          await stop();
        }
      }
    },
  };
}

export type CardReader = NonNullable<Awaited<ReturnType<typeof getCardReader>>>;
