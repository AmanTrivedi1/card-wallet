import { cn } from "@/utils/cn";
import { ScrollView } from "react-native";
import { ScreenArea } from "./screen-area";
import type { PropsWithChildren } from "react";
import { usePullToRefresh } from "./use-pull-to-refresh";

export type ScreenProps = PropsWithChildren<{
  contentClassName?: string;
  onRefresh?: () => Promise<unknown>;
}>;

export function Screen({ children, contentClassName, onRefresh }: ScreenProps) {
  const refreshControl = usePullToRefresh(onRefresh);
  return (
    <ScreenArea>
      <ScrollView
        className="flex-1"
        refreshControl={refreshControl}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName={cn("grow px-screen pt-screen-top pb-space-lg", contentClassName)}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </ScreenArea>
  );
}
