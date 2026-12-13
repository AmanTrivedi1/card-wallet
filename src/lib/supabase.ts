// Polyfills must load before the Supabase client is created.
import "./pkce-crypto";
import "react-native-url-polyfill/auto";

import { createClient } from "@supabase/supabase-js";
import { authStorage } from "./auth-storage";
import { env } from "./env";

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
  },
);
