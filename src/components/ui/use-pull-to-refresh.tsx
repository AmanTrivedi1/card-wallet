import { useState } from "react";
import { useTheme } from "@/theme/use-theme";
import { RefreshControl } from "react-native";

export function usePullToRefresh(onRefresh?: () => Promise<unknown>) {
  const { colors } = useTheme();
  const [isRefreshing, setIsRefreshing] = useState(false);
  if (!onRefresh) return undefined;

  const refresh = async () => {
    setIsRefreshing(true);
    await onRefresh().finally(() => setIsRefreshing(false));
  };
  return (
    <RefreshControl
      refreshing={isRefreshing}
      onRefresh={() => void refresh()}
      colors={[colors.accent]}
      progressBackgroundColor={colors.raised}
    />
  );
}
