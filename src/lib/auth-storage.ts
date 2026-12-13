import type { SupportedStorage } from "@supabase/supabase-js";
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/*
 * Where Supabase keeps the signed-in session.
 *
 * Native: expo-secure-store (Keychain / Keystore). SecureStore values have a
 * size limit, and a Supabase session is larger, so each value is split into
 * chunks. A small "manifest" records how many chunks belong to the current
 * value. New chunks are written under a fresh "generation" id before the
 * manifest switches to them, so a crash mid-write never leaves a broken session.
 *
 * Web: localStorage (not encrypted; the web build is for development only).
 */

const CHUNK_SIZE = 512;
const STORAGE_PREFIX = "cardwallet.auth";

type SecureManifest = {
  version: 1;
  generation: string;
  count: number;
};

const webStorage: SupportedStorage = {
  getItem: async (key) => {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem(key);
  },
  setItem: async (key, value) => {
    if (typeof window === "undefined") {
      throw new Error("Browser storage is unavailable during server rendering.");
    }

    window.localStorage.setItem(key, value);
  },
  removeItem: async (key) => {
    if (typeof window === "undefined") {
      throw new Error("Browser storage is unavailable during server rendering.");
    }

    window.localStorage.removeItem(key);
  },
};

function getBaseKey(key: string) {
  if (!/^[A-Za-z0-9._-]+$/.test(key)) {
    throw new Error("Supabase supplied an unsupported secure storage key.");
  }

  return `${STORAGE_PREFIX}.${key}`;
}

function splitIntoChunks(value: string) {
  const chunks: string[] = [];

  for (let start = 0; start < value.length;) {
    let end = Math.min(start + CHUNK_SIZE, value.length);
    const lastCodeUnit = value.charCodeAt(end - 1);

    if (end < value.length && lastCodeUnit >= 0xd800 && lastCodeUnit <= 0xdbff) {
      end -= 1;
    }

    chunks.push(value.slice(start, end));
    start = end;
  }

  return chunks.length > 0 ? chunks : [""];
}

async function getManifest(key: string): Promise<SecureManifest | null> {
  const value = await SecureStore.getItemAsync(`${getBaseKey(key)}.manifest`);

  if (value === null) {
    return null;
  }

  let manifest: unknown;
  try {
    manifest = JSON.parse(value);
  } catch {
    throw new Error("The saved authentication session metadata is invalid.");
  }

  if (
    typeof manifest !== "object" ||
    manifest === null ||
    !("version" in manifest) ||
    manifest.version !== 1 ||
    !("generation" in manifest) ||
    typeof manifest.generation !== "string" ||
    !/^[a-z0-9-]+$/.test(manifest.generation) ||
    !("count" in manifest) ||
    typeof manifest.count !== "number" ||
    !Number.isSafeInteger(manifest.count) ||
    manifest.count < 1
  ) {
    throw new Error("The saved authentication session metadata is invalid.");
  }

  return manifest as SecureManifest;
}

function getChunkKey(baseKey: string, generation: string, index: number) {
  return `${baseKey}.${generation}.${index}`;
}

const secureStorage: SupportedStorage = {
  getItem: async (key) => {
    const baseKey = getBaseKey(key);
    const manifest = await getManifest(key);

    if (!manifest) {
      return null;
    }

    const chunks = await Promise.all(
      Array.from({ length: manifest.count }, (_, index) =>
        SecureStore.getItemAsync(getChunkKey(baseKey, manifest.generation, index)),
      ),
    );

    if (chunks.some((chunk) => chunk === null)) {
      throw new Error("The saved authentication session is incomplete.");
    }

    return (chunks as string[]).join("");
  },
  setItem: async (key, value) => {
    const baseKey = getBaseKey(key);
    const previousManifest = await getManifest(key);
    const generation = Crypto.randomUUID();
    const chunks = splitIntoChunks(value);
    const writtenKeys: string[] = [];
    let manifestCommitted = false;

    try {
      for (const [index, chunk] of chunks.entries()) {
        const chunkKey = getChunkKey(baseKey, generation, index);
        await SecureStore.setItemAsync(chunkKey, chunk);
        writtenKeys.push(chunkKey);
      }

      await SecureStore.setItemAsync(
        `${baseKey}.manifest`,
        JSON.stringify({ version: 1, generation, count: chunks.length }),
      );
      manifestCommitted = true;

      if (previousManifest) {
        await Promise.all(
          Array.from({ length: previousManifest.count }, (_, index) =>
            SecureStore.deleteItemAsync(getChunkKey(baseKey, previousManifest.generation, index)),
          ),
        );
      }
    } catch (error) {
      if (!manifestCommitted) {
        await Promise.all(writtenKeys.map((chunkKey) => SecureStore.deleteItemAsync(chunkKey)));
      }

      throw error;
    }
  },
  removeItem: async (key) => {
    const baseKey = getBaseKey(key);
    const manifest = await getManifest(key);

    await SecureStore.deleteItemAsync(`${baseKey}.manifest`);

    if (manifest) {
      await Promise.all(
        Array.from({ length: manifest.count }, (_, index) =>
          SecureStore.deleteItemAsync(getChunkKey(baseKey, manifest.generation, index)),
        ),
      );
    }
  },
};

export const authStorage: SupportedStorage = Platform.OS === "web" ? webStorage : secureStorage;
