import { useEffect } from "react";
import { AppState } from "react-native";
import { supabase } from "@/lib/supabase";

/**
 * Refreshes the Supabase session token only while the app is in the foreground.
 * Supabase recommends this on mobile, where timers keep running in the background.
 */
export function useSupabaseAutoRefresh() {
  useEffect(() => {
    const updateRefreshState = (state: string | null | undefined) => {
      if (state === "active") {
        void supabase.auth.startAutoRefresh();
      } else {
        void supabase.auth.stopAutoRefresh();
      }
    };

    updateRefreshState(AppState.currentState);
    const subscription = AppState.addEventListener("change", updateRefreshState);

    return () => {
      subscription.remove();
      void supabase.auth.stopAutoRefresh();
    };
  }, []);
}
