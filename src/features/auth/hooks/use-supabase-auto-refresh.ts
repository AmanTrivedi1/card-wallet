import { useEffect } from "react";
import { AppState } from "react-native";
import { supabase } from "@/lib/supabase";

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
