import { Platform } from "react-native";
import * as ExpoCrypto from "expo-crypto";

/*
 * Supabase's PKCE sign-in flow needs the Web Crypto API
 * (crypto.getRandomValues and crypto.subtle.digest with SHA-256).
 * Hermes, React Native's JS engine, doesn't provide it, so on native we fill
 * in only the missing pieces using expo-crypto. Imported for its side effect
 * by src/lib/supabase.ts, before the Supabase client is created.
 */

function toUint8Array(data: BufferSource) {
  if (ArrayBuffer.isView(data)) {
    return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }

  return new Uint8Array(data);
}

if (Platform.OS !== "web") {
  const currentCrypto = Reflect.get(globalThis, "crypto") as Crypto | undefined;

  if (!currentCrypto?.getRandomValues || !currentCrypto.subtle?.digest) {
    const subtle = currentCrypto?.subtle?.digest
      ? currentCrypto.subtle
      : (Object.create(currentCrypto?.subtle ?? null) as SubtleCrypto);

    if (!subtle.digest) {
      Object.defineProperty(subtle, "digest", {
        configurable: true,
        value: (algorithm: AlgorithmIdentifier, data: BufferSource) => {
          const name = typeof algorithm === "string" ? algorithm : algorithm.name;

          if (name.toUpperCase() !== "SHA-256") {
            return Promise.reject(new Error(`Unsupported native digest algorithm: ${name}`));
          }

          return ExpoCrypto.digest(ExpoCrypto.CryptoDigestAlgorithm.SHA256, toUint8Array(data));
        },
      });
    }

    const crypto = Object.create(currentCrypto ?? null) as Crypto;
    Object.defineProperties(crypto, {
      getRandomValues: {
        configurable: true,
        value: currentCrypto?.getRandomValues?.bind(currentCrypto) ?? ExpoCrypto.getRandomValues,
      },
      subtle: { configurable: true, value: subtle },
    });

    Object.defineProperty(globalThis, "crypto", {
      configurable: true,
      value: crypto,
      writable: true,
    });
  }
}
