// Polyfills must load before the Supabase client is created.
import "./pkce-crypto";
import "react-native-url-polyfill/auto";
import { env } from "./env";
import { trackedFetch } from "./connection";
import { authStorage } from "./auth-storage";
import { createClient } from "@supabase/supabase-js";

const DATABASE_TIMEOUT_MS = 30_000;

export const supabase = createClient(
  env.EXPO_PUBLIC_SUPABASE_URL,
  env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      storage: authStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: "pkce",
    },
    // TanStack Query retries. Retrying here too keeps people waiting when there is no internet.
    db: { timeout: DATABASE_TIMEOUT_MS, retry: false },
    global: { fetch: trackedFetch },
  },
);
