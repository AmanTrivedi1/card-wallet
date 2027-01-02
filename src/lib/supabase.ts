// Polyfills must load before the Supabase client is created.
import "./pkce-crypto";
import "react-native-url-polyfill/auto";
import { env } from "./env";
import { authStorage } from "./auth-storage";
import { isDataRequest, trackedFetch } from "./connection";
import { createClient, isAuthApiError } from "@supabase/supabase-js";

const DATABASE_TIMEOUT_MS = 30_000;

/** An admin can log someone out everywhere. The server then refuses this phone's login before it expires. */
async function clearRemovedLogin() {
  const { error } = await supabase.auth.getUser();
  if (isAuthApiError(error) && error.code === "user_not_found") {
    await supabase.auth.signOut({ scope: "local" });
  }
}

const appFetch: typeof fetch = async (input, init) => {
  const response = await trackedFetch(input, init);
  if (response.status === 401 && isDataRequest(input)) {
    void clearRemovedLogin().catch(() => undefined);
  }
  return response;
};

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
    global: { fetch: appFetch },
  },
);
